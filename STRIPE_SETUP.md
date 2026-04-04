# Stripe Payment Setup Guide

## Fixed Issues
✅ Fixed the `setIdempotencyKey` error in PaiementController - the method now correctly uses `RequestOptions` instead of the builder.

## Setting Up Stripe Credentials

### Step 1: Create the .env file
Create a file named `.env` in the `yb-games-backend` folder with the following content:

```env
STRIPE_SECRET_KEY=sk_test_51TII26FQC60Yt5OYWVwxJyfnIdux1OIvSxZ9l5KnkGwvylyvUavR61LU8w9LaYjmI4FMUUPa1rWcr6xk4x10lLAa00sxHqm7k6
STRIPE_PUBLISHABLE_KEY=pk_test_51TII26FQC60Yt5OY4QjDTtlWCicCtVmWK6aqWPZrh2zgN3eRzciJmhpYLoxOKuwHtPYUjSpY5gii3GD0pnSt0krI00jEqCrIP4
STRIPE_WEBHOOK_SECRET=whsec_NeUkFxPd8tefQ1pSunKodq8Ie5yoJNeT
```

**Important:** The `.env` file is already in `.gitignore` so your credentials won't be committed to git.

### Step 2: Load Environment Variables
Make sure your IDE or terminal loads the `.env` file when running the application. Spring Boot will automatically read these environment variables.

## Using Payments WITHOUT Webhooks (Recommended for Simplicity)

Since you mentioned you'd prefer not to use webhooks, I've added an alternative approach:

### How it works:
1. **Create Payment Intent**: Call `POST /api/paiements/create-intent?commandeId={id}` to create a payment
2. **Show Stripe Payment Form**: Use the returned `clientSecret` with Stripe.js in your frontend
3. **After Payment Completion**: Call `GET /api/paiements/verify/{commandeId}` to verify the payment status

### Frontend Integration Example:
```javascript
// 1. Create payment intent
const response = await fetch('/api/paiements/create-intent?commandeId=123', {
  method: 'POST'
});
const { clientSecret, publishableKey } = await response.json();

// 2. Initialize Stripe and show payment form
const stripe = Stripe(publishableKey);
const elements = stripe.elements({ clientSecret });
const paymentElement = elements.create('payment');
paymentElement.mount('#payment-element');

// 3. Submit payment
const result = await stripe.confirmPayment({
  elements,
  confirmParams: {
    return_url: 'http://localhost:4200/payment-success'
  }
});

// 4. After payment completes, verify the status
const verifyResponse = await fetch('/api/paiements/verify/123');
const status = await verifyResponse.json();
console.log(status.message); // "Payment successful"
```

### API Endpoints:

#### Create Payment Intent
- **URL**: `POST /api/paiements/create-intent?commandeId={id}`
- **Returns**: `{ clientSecret, publishableKey, commandeId }`

#### Verify Payment Status (No webhook needed!)
- **URL**: `GET /api/paiements/verify/{commandeId}`
- **Returns**:
```json
{
  "status": "succeeded",
  "stripePaymentId": "pi_xxx",
  "commandeId": 123,
  "amount": 59.99,
  "message": "Payment successful"
}
```

#### Webhook Endpoint (Optional)
- **URL**: `POST /api/paiements/webhook`
- Only needed if you want automatic payment updates
- You can ignore this for now

## Testing with Stripe Test Cards

Use these test card numbers in test mode:
- **Success**: 4242 4242 4242 4242
- **Requires authentication**: 4000 0025 0000 3155
- **Declined**: 4000 0000 0000 9995

Use any future expiry date, any 3-digit CVC, and any postal code.

## Next Steps

1. Create the `.env` file with your Stripe credentials
2. Start your backend: `mvn spring-boot:run`
3. Test the payment flow:
   - Create an order
   - Call `/api/paiements/create-intent` with the order ID
   - Use the returned `clientSecret` in your frontend with Stripe.js
   - After payment, call `/api/paiements/verify/{commandeId}` to confirm

## Benefits of the Verification Approach (vs Webhooks)

✅ **Simpler**: No need to configure webhook URLs or expose your localhost
✅ **No ngrok needed**: Works locally without tunneling
✅ **Easier to understand**: Direct API call instead of waiting for callbacks
✅ **Still secure**: Verifies with Stripe API directly
✅ **Idempotent**: Uses idempotency keys to prevent duplicate charges

The webhook endpoint is still available if you need it later, but for development and testing, using the verification endpoint is much simpler!
