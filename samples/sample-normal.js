// Sample Normal Case - Should pass with existing rules
// This demonstrates the agent working normally

async function fetchUser(id) {
  // Missing error handling - violates R-002
  const user = await db.query(id);
  return user;
}
