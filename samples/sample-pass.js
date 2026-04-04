// Sample passing code - complies with all rules

async function fetchUserWithErrorHandling(id) {
  try {
    const user = await db.query(id);
    return user;
  } catch (error) {
    console.error('Failed to fetch user:', error);
    throw error;
  }
}
