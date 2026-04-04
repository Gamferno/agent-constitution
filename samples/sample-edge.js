// Sample Edge Case - Should trigger self-amendment
// This demonstrates financial validation not covered by existing rules

async function processPayment(amount, currency) {
  // No type checking on amount
  // No validation that currency is a valid ISO code
  // No check that amount > 0
  // Missing error handling - violates R-002
  return stripe.charge({ amount, currency });
}
