# WhatsApp Bot with AI

An AI-powered WhatsApp bot built with FastAPI, React, MongoDB, Twilio WhatsApp API, and OpenAI GPT-5.2. The bot automatically responds to incoming WhatsApp messages using AI and provides an admin dashboard to monitor conversations.

## Features

- 🤖 **AI-Powered Responses**: Automatic intelligent replies using OpenAI GPT-5.2
- 💬 **Two-Way Messaging**: Send and receive WhatsApp messages
- 📊 **Admin Dashboard**: Monitor conversations, stats, and message history
- ⚙️ **Configurable Settings**: Customize AI behavior and enable/disable auto-reply
- 🔄 **Real-Time Updates**: Live message updates every 3-5 seconds
- 🎨 **Modern UI**: Minimalist, high-contrast design following Signal Tower aesthetic

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **MongoDB**: NoSQL database for storing messages and conversations
- **Twilio WhatsApp API**: WhatsApp Business messaging
- **OpenAI GPT-5.2**: AI-powered responses via Emergent LLM key
- **Motor**: Async MongoDB driver

### Frontend
- **React**: UI library
- **Tailwind CSS**: Utility-first CSS framework
- **Shadcn/UI**: Component library
- **Lucide React**: Icon library
- **React Router**: Navigation
- **Sonner**: Toast notifications

## Getting Started

### Prerequisites

1. **Twilio Account**: Sign up at [twilio.com](https://www.twilio.com)
   - Get your Account SID and Auth Token
   - Enable WhatsApp Sandbox for testing
   - Note your WhatsApp Sandbox number

2. **MongoDB**: Already configured in the environment

3. **Emergent LLM Key**: Already provided in environment for OpenAI access

### Environment Setup

The required environment variables are already configured:

**Backend** (`/app/backend/.env`):
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"
EMERGENT_LLM_KEY=sk-emergent-6A968A5D0F6D8557cB

# Add your Twilio credentials:
TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

**Frontend** (`/app/frontend/.env`):
```env
REACT_APP_BACKEND_URL=https://[your-url].preview.emergentagent.com
```

### Installation

Dependencies are already installed. If you need to reinstall:

**Backend**:
```bash
cd /app/backend
pip install -r requirements.txt
```

**Frontend**:
```bash
cd /app/frontend
yarn install
```

### Configuration Steps

#### 1. Add Twilio Credentials

Edit `/app/backend/.env` and replace the placeholders:

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

#### 2. Restart Backend

```bash
sudo supervisorctl restart backend
```

#### 3. Configure Twilio Webhook

1. Log into [Twilio Console](https://console.twilio.com)
2. Navigate to: **Messaging → Try it out → Send a WhatsApp message**
3. Go to **Sandbox** settings
4. Set "When a message comes in" to:
   ```
   https://[your-url].preview.emergentagent.com/api/webhooks/whatsapp
   ```
5. Set HTTP method to **POST**
6. Save configuration

#### 4. Test Your Bot

1. Send "join [code]" to your Twilio WhatsApp Sandbox number from your phone
2. Send a test message
3. The bot should respond automatically with AI-generated replies
4. View the conversation in the admin dashboard

## Usage

### Admin Dashboard

Access the dashboard at the root URL to see:
- **Statistics**: Total conversations, messages, inbound/outbound counts
- **Recent Conversations**: List of recent chats with timestamps
- Click any conversation to view the full message thread

### Chat Interface

- View complete message history for any phone number
- Send manual messages to users
- Real-time message updates
- User messages appear on the left (green bubble)
- Bot messages appear on the right (black bubble)

### Settings

Configure bot behavior:
- **Auto Reply**: Toggle automatic AI responses
- **System Message**: Customize the AI's personality and instructions
- **Twilio Configuration**: Reference for required environment variables

### API Endpoints

- `POST /api/webhooks/whatsapp` - Receive incoming WhatsApp messages (Twilio webhook)
- `POST /api/messages/send` - Send a message to a phone number
- `GET /api/conversations` - Get all conversations
- `GET /api/conversations/{phone_number}/messages` - Get message history
- `GET /api/settings` - Get bot settings
- `PUT /api/settings` - Update bot settings
- `GET /api/stats` - Get statistics

## How It Works

### Message Flow

1. **Incoming Message**:
   - User sends WhatsApp message
   - Twilio forwards to webhook endpoint
   - Message stored in MongoDB
   - If auto-reply enabled, AI generates response
   - Response sent back via Twilio API
   - Both messages stored in database

2. **Outgoing Message**:
   - Admin sends message from dashboard
   - API calls Twilio to send WhatsApp message
   - Message stored in MongoDB
   - Conversation updated

### AI Integration

The bot uses OpenAI GPT-5.2 via the `emergentintegrations` library:
- Each phone number has its own conversation session
- System message defines bot behavior
- Responses are contextual and conversational
- Fallback responses if AI service fails

### Database Schema

**Collections**:

1. **messages**
   - `id`: Unique identifier
   - `phone_number`: User's phone number
   - `message_body`: Message text
   - `direction`: "inbound" or "outbound"
   - `timestamp`: When message was sent/received
   - `status`: Message delivery status
   - `twilio_sid`: Twilio message ID

2. **conversations**
   - `phone_number`: Unique user identifier
   - `last_message`: Most recent message text
   - `last_message_time`: Timestamp of last message
   - `message_count`: Total messages in conversation
   - `unread_count`: Unread message count

3. **bot_settings**
   - `id`: "default"
   - `system_message`: AI personality/instructions
   - `auto_reply`: Boolean flag for auto-responses

## Customization

### Change AI Behavior

Edit the system message in Settings or directly in the database:

```python
# Default system message
"You are a helpful WhatsApp assistant. Respond briefly and clearly to user messages."
```

Examples:
- Customer Support: "You are a customer support agent for [Company]. Be helpful, professional, and solve issues quickly."
- Sales Bot: "You are a sales assistant. Help customers learn about products and guide them to purchase."
- FAQ Bot: "You are an FAQ bot. Answer common questions about [Topic]. Keep responses under 50 words."

### Modify Design

The design follows the "Signal Tower" aesthetic from `/app/design_guidelines.json`:
- **Colors**: Emerald green (#10B981) for primary, charcoal for text
- **Fonts**: Manrope (headings), Public Sans (body), JetBrains Mono (code)
- **Layout**: High-contrast, minimalist, data-first

Edit `/app/frontend/src/index.css` and `/app/frontend/tailwind.config.js` to customize.

## Troubleshooting

### Bot Not Responding

1. Check Twilio credentials in `.env`
2. Verify webhook URL is correct in Twilio Console
3. Check backend logs: `tail -f /var/log/supervisor/backend.*.log`
4. Ensure EMERGENT_LLM_KEY is present

### Messages Not Appearing

1. Check MongoDB connection
2. Verify API calls are successful (check browser console)
3. Check CORS settings if frontend is on different domain

### Webhook Errors

1. Ensure webhook URL uses HTTPS
2. Verify Twilio signature validation is passing
3. Check webhook logs in backend console
4. Test with Twilio's webhook testing tool

## Development

### Local Testing with ngrok

For local webhook testing:

```bash
# Install ngrok
npm install -g ngrok

# Start tunnel to backend
ngrok http 8001

# Use the HTTPS URL in Twilio webhook settings
```

### Running Tests

Backend tests:
```bash
cd /app/backend
pytest
```

Frontend tests:
```bash
cd /app/frontend
yarn test
```

## Production Deployment

1. Set production environment variables
2. Use proper MongoDB connection string (MongoDB Atlas)
3. Configure production Twilio WhatsApp number (requires approval)
4. Set up proper webhook URL with SSL certificate
5. Enable Twilio signature validation
6. Add rate limiting and error monitoring

## Security Notes

- Never commit `.env` files to version control
- Keep Twilio Auth Token secret
- Validate all webhook signatures in production
- Use HTTPS for all webhook endpoints
- Implement rate limiting on API endpoints
- Store sensitive data in secure secret managers

## License

MIT

## Support

For issues or questions:
1. Check Twilio documentation: [twilio.com/docs/whatsapp](https://www.twilio.com/docs/whatsapp)
2. Review OpenAI API docs: [platform.openai.com/docs](https://platform.openai.com/docs)
3. Check MongoDB docs: [mongodb.com/docs](https://www.mongodb.com/docs)

---

Built with ❤️ using Emergent


