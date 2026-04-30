# Digital Banking System (Express.js)

## Features
- Customer onboarding with BVN/NIN verification
- Account creation after successful onboarding
- One account per customer
- Automatic ₦15,000 wallet funding on account creation
- Name enquiry
- Intra-bank transfer
- Inter-bank transfer
- Account balance check
- Transaction status check
- Transaction history scoped to the logged-in customer only

## Setup
1. Copy `.env.example` to `.env`
2. Run `npm install`
3. Run `npm start`

## Important
My project ships with a mock verification mode so the full flow can run without real BVN/NIN data.
Set `NIBSS_MODE=mock` for local testing.
If you later receive the real Swagger credentials, switch the service implementation in `src/services/nibss.service.js`.
