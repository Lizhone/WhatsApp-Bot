import { PrismaClient } from "@prisma/client";
import { sendWhatsAppMessage } from "../utils/sendWhatsApp.js";
const prisma = new PrismaClient();
/* =====================================================
   CREATE SERVICE BOOKING
===================================================== */
export const createServiceBooking = async (req, res) => {
  try {
    let customerId;
    let vehicle;

    /* =====================================================
       📱 WHATSAPP FLOW (VEHICLE BASED)
    ===================================================== */
    if (req.body.mobileNumber) {
      console.log("📱 WHATSAPP FLOW");

      const phone = req.body.mobileNumber;
      console.log("USER PHONE:", phone);

      const vehicleInput = String(req.body.vehicleNumber || "").trim();

      if (!vehicleInput) {
        return res.status(400).json({
          error: "Vehicle number is required",
        });
      }

      vehicle = await prisma.vehicle.findFirst({
        where: {
          OR: [
            { vinNumber: vehicleInput },
            { registrationNumber: vehicleInput },
          ],
        },
      });

      if (!vehicle) {
        console.log("❌ VEHICLE NOT FOUND:", vehicleInput);

        return res.status(400).json({
          error: "Vehicle not found. Please use registered vehicle.",
        });
      }

      customerId = vehicle.customerId;

      if (!customerId) {
        return res.status(400).json({
          error: "Customer not linked to this vehicle.",
        });
      }

      console.log("✅ VEHICLE FOUND:", vehicle.vinNumber);
      console.log("✅ CUSTOMER ID:", customerId);
    }

    /* =====================================================
       VALIDATION
    ===================================================== */
    const { vehiclePart, serviceType, preferredDate, timeSlot, notes } =
      req.body;

    const parsedDate = new Date(preferredDate);

    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        error: "Invalid date format",
      });
    }

    if (!vehiclePart || !serviceType || !preferredDate || !timeSlot) {
      return res.status(400).json({
        error: "All required fields must be provided",
      });
    }

    if (!vehicle && !req.user) {
      return res.status(400).json({
        error: "Vehicle missing for booking",
      });
    }

    /* =====================================================
       SLOT BLOCKING
    ===================================================== */
    const existing = await prisma.serviceBooking.findFirst({
      where: {
        preferredDate: parsedDate,
        timeSlot: timeSlot,
      },
    });

    if (existing) {
      return res.status(400).json({
        error: "This time slot is already booked",
      });
    }

    /* =====================================================
       CREATE BOOKING
    ===================================================== */
    const finalNotes = notes || "";

    const booking = await prisma.serviceBooking.create({
      data: {
        customerId,
        vehicleId: vehicle?.id, // ✅ important
        vehiclePart,
        serviceType,
        preferredDate: parsedDate,
        timeSlot,
        notes: finalNotes,
      },
    });

    /* =====================================================
       CREATE JOB CARD
    ===================================================== */
    if (!vehicle || !vehicle.id) {
      return res.status(400).json({
        error: "Vehicle missing for job card creation",
      });
    }

    const jobCard = await prisma.jobCard.create({
      data: {
        jobCardNumber: `JC-${Date.now()}`,
        customer: { connect: { id: booking.customerId } },
        vehicle: { connect: { id: vehicle.id } },
        serviceType: booking.serviceType,
        serviceInDatetime: booking.preferredDate,
        status: "OPEN",
        remarks: booking.notes || "",
      },
    });

    /* =====================================================
       WHATSAPP NOTIFICATION
    ===================================================== */
    const customerDetails = await prisma.customer.findUnique({
      where: { id: booking.customerId },
    });

    if (customerDetails?.mobileNumber) {
      await sendWhatsAppMessage(
        `+91${customerDetails.mobileNumber}`,
        `✅ Booking Confirmed!

🧾 Job Card: ${jobCard.jobCardNumber}
🔧 Service: ${booking.serviceType}
📅 Date: ${booking.preferredDate.toDateString()}
⏰ Time: ${booking.timeSlot}

👉 Reply "hi" to manage your booking`
      );
    }

    /* =====================================================
       LINK JOB CARD
    ===================================================== */
    await prisma.serviceBooking.update({
      where: { id: booking.id },
      data: { jobCardId: jobCard.id },
    });

    return res.status(201).json({
      message: "Booking confirmed",
      bookingId: booking.id,
      jobCardId: jobCard.id,
    });

  } catch (error) {
    console.error("🔥 FULL ERROR:", error);

    return res.status(500).json({
      error: error.message || "Failed to create service booking",
    });
  }
};