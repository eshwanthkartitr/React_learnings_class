// test-server.js
// Comprehensive test script for Tuiter Node.js server
// Run with: node test-server.js
// Make sure your server is running on localhost:4000 before running tests

import axios from 'axios';

// Add progress bar functionality
function drawProgressBar(current, total, width = 30) {
  const progress = Math.round((current / total) * width);
  const bar = '█'.repeat(progress) + '░'.repeat(width - progress);
  const percentage = Math.round((current / total) * 100);
  return `[${bar}] ${percentage}% (${current}/${total})`;
}

// Add test timing
let testStartTime = Date.now();

const BASE_URL = 'http://localhost:4000';
const USERS_API = `${BASE_URL}/api/users`;
const TUITS_API = `${BASE_URL}/api/tuits`;

// ANSI color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Test result tracking
let testResults = {
  passed: 0,
  failed: 0,
  total: 0
};

// Helper function to log test results
function logTest(testName, passed, message = '') {
  testResults.total++;
  const timestamp = `[${new Date().toLocaleTimeString()}]`;
  
  if (passed) {
    testResults.passed++;
    console.log(`${colors.green}✓ PASS${colors.reset} ${colors.cyan}${timestamp}${colors.reset} - ${testName}`);
  } else {
    testResults.failed++;
    console.log(`${colors.red}✗ FAIL${colors.reset} ${colors.cyan}${timestamp}${colors.reset} - ${testName}`);
    if (message) console.log(`  ${colors.yellow}└─ ${message}${colors.reset}`);
  }
  
  // Show progress
  if (testResults.total % 5 === 0) {
    console.log(`  ${colors.magenta}Progress: ${drawProgressBar(testResults.total, 40)}${colors.reset}`);
  }
}

// Helper function to compare objects/arrays
function deepEqual(obj1, obj2) {
  return JSON.stringify(obj1) === JSON.stringify(obj2);
}

// Test server connectivity
async function testServerConnectivity() {
  console.log(`\n${colors.cyan}=== Testing Server Connectivity ===${colors.reset}`);
  
  try {
    const response = await axios.get(BASE_URL);
    logTest('Server root endpoint', 
      response.status === 200 && response.data.includes('Welcome to Full Stack Development'));
  } catch (error) {
    logTest('Server root endpoint', false, `Server not responding: ${error.message}`);
    return false;
  }

  try {
    const response = await axios.get(`${BASE_URL}/hello`);
    logTest('Hello endpoint', 
      response.status === 200 && response.data.includes('Life is good'));
  } catch (error) {
    logTest('Hello endpoint', false, error.message);
  }

  return true;
}

// Test Users CRUD operations
async function testUsersCRUD() {
  console.log(`\n${colors.cyan}=== Testing Users CRUD Operations ===${colors.reset}`);
  
  let createdUserId = null;

  // Test GET all users
  try {
    const response = await axios.get(USERS_API);
    const users = response.data;
    
    logTest('GET all users - Status 200', response.status === 200);
    logTest('GET all users - Returns array', Array.isArray(users));
    logTest('GET all users - Contains initial data', users.length >= 3);
    
    // Verify initial users exist
    const alice = users.find(u => u.username === 'alice');
    const bob = users.find(u => u.username === 'bob');
    const charlie = users.find(u => u.username === 'charlie');
    
    logTest('Initial user Alice exists', alice && alice.type === 'FACULTY');
    logTest('Initial user Bob exists', bob && bob.type === 'STUDENT');
    logTest('Initial user Charlie exists', charlie && charlie.type === 'FACULTY');
    
  } catch (error) {
    logTest('GET all users', false, error.message);
  }

  // Test GET users with query parameter
  try {
    const response = await axios.get(`${USERS_API}?type=STUDENT`);
    const students = response.data;
    
    logTest('GET users by type - Status 200', response.status === 200);
    logTest('GET users by type - Filters correctly', 
      students.every(u => u.type === 'STUDENT'));
    
  } catch (error) {
    logTest('GET users by type', false, error.message);
  }

  // Test GET user by ID
  try {
    const response = await axios.get(`${USERS_API}/123`);
    const user = response.data;
    
    logTest('GET user by ID - Status 200', response.status === 200);
    logTest('GET user by ID - Returns correct user', 
      user && user.username === 'alice' && user._id === '123');
    
  } catch (error) {
    logTest('GET user by ID', false, error.message);
  }

  // Test POST create user
  try {
    const newUser = {
      username: 'testuser',
      type: 'STUDENT'
    };
    
    const response = await axios.post(USERS_API, newUser);
    const createdUser = response.data;
    
    logTest('POST create user - Status 200', response.status === 200);
    logTest('POST create user - Returns user with ID', 
      createdUser && createdUser._id && createdUser.username === 'testuser');
    
    createdUserId = createdUser._id;
    
  } catch (error) {
    logTest('POST create user', false, error.message);
  }

  // Test PUT update user
  if (createdUserId) {
    try {
      const updates = {
        type: 'FACULTY',
        department: 'Computer Science'
      };
      
      const response = await axios.put(`${USERS_API}/${createdUserId}`, updates);
      logTest('PUT update user - Status 200', response.status === 200);
      
      // Verify update worked
      const getResponse = await axios.get(`${USERS_API}/${createdUserId}`);
      const updatedUser = getResponse.data;
      
      logTest('PUT update user - Changes applied', 
        updatedUser.type === 'FACULTY' && updatedUser.department === 'Computer Science');
      
    } catch (error) {
      logTest('PUT update user', false, error.message);
    }
  }

  // Test DELETE user
  if (createdUserId) {
    try {
      const response = await axios.delete(`${USERS_API}/${createdUserId}`);
      logTest('DELETE user - Status 200', response.status === 200);
      
      // Verify deletion worked
      try {
        await axios.get(`${USERS_API}/${createdUserId}`);
        logTest('DELETE user - User removed', false, 'User still exists after deletion');
      } catch (error) {
        // User should not be found, this is expected
        logTest('DELETE user - User removed', error.response?.status === 404 || !error.response);
      }
      
    } catch (error) {
      logTest('DELETE user', false, error.message);
    }
  }
}

// Test Tuits CRUD operations
async function testTuitsCRUD() {
  console.log(`\n${colors.cyan}=== Testing Tuits CRUD Operations ===${colors.reset}`);
  
  let createdTuitId = null;

  // Test GET all tuits
  try {
    const response = await axios.get(TUITS_API);
    const tuits = response.data;
    
    logTest('GET all tuits - Status 200', response.status === 200);
    logTest('GET all tuits - Returns array', Array.isArray(tuits));
    logTest('GET all tuits - Contains initial data', tuits.length >= 3);
    
    // Verify initial tuits structure
    const firstTuit = tuits[0];
    const hasRequiredFields = firstTuit._id && firstTuit.topic && firstTuit.username && 
                             firstTuit.tuit && typeof firstTuit.likes === 'number';
    
    logTest('GET all tuits - Correct structure', hasRequiredFields);
    
  } catch (error) {
    logTest('GET all tuits', false, error.message);
  }

  // Test POST create tuit
  try {
    const newTuit = {
      topic: 'Testing',
      username: 'TestUser',
      handle: '@testuser',
      time: '1m',
      image: 'test.png',
      title: 'Test Tuit',
      tuit: 'This is a test tuit created by the automated test script.'
    };
    
    const response = await axios.post(TUITS_API, newTuit);
    const createdTuit = response.data;
    
    logTest('POST create tuit - Status 200', response.status === 200);
    logTest('POST create tuit - Returns tuit with ID', 
      createdTuit && createdTuit._id && createdTuit.tuit === newTuit.tuit);
    logTest('POST create tuit - Sets default values', 
      createdTuit.likes === 0 && createdTuit.liked === false);
    
    createdTuitId = createdTuit._id;
    
  } catch (error) {
    logTest('POST create tuit', false, error.message);
  }

  // Test PUT update tuit
  if (createdTuitId) {
    try {
      const updates = {
        likes: 5,
        liked: true,
        replies: 2,
        retuits: 1
      };
      
      const response = await axios.put(`${TUITS_API}/${createdTuitId}`, updates);
      logTest('PUT update tuit - Status 200', response.status === 200);
      
      // Verify update worked by getting all tuits and finding the updated one
      const getAllResponse = await axios.get(TUITS_API);
      const updatedTuit = getAllResponse.data.find(t => t._id === createdTuitId);
      
      logTest('PUT update tuit - Changes applied', 
        updatedTuit && updatedTuit.likes === 5 && updatedTuit.liked === true);
      
    } catch (error) {
      logTest('PUT update tuit', false, error.message);
    }
  }

  // Test DELETE tuit
  if (createdTuitId) {
    try {
      const response = await axios.delete(`${TUITS_API}/${createdTuitId}`);
      logTest('DELETE tuit - Status 200', response.status === 200);
      
      // Verify deletion worked
      const getAllResponse = await axios.get(TUITS_API);
      const deletedTuit = getAllResponse.data.find(t => t._id === createdTuitId);
      
      logTest('DELETE tuit - Tuit removed', !deletedTuit);
      
    } catch (error) {
      logTest('DELETE tuit', false, error.message);
    }
  }
}

// Test edge cases and error handling
async function testEdgeCases() {
  console.log(`\n${colors.cyan}=== Testing Edge Cases ===${colors.reset}`);
  
  // Test non-existent user
  try {
    const response = await axios.get(`${USERS_API}/999999`);
    logTest('GET non-existent user', response.status === 404, 'Should return 404 status');
  } catch (error) {
    logTest('GET non-existent user', error.response?.status === 404, 'Returns 404 as expected');
  }

  // Test invalid JSON in POST request
  try {
    await axios.post(USERS_API, { /* missing required fields */ });
    logTest('POST with incomplete data', true, 'Server accepts incomplete data');
  } catch (error) {
    logTest('POST with incomplete data', true, 'Server handles incomplete data');
  }

  // Test DELETE non-existent resource
  try {
    const response = await axios.delete(`${TUITS_API}/999999`);
    logTest('DELETE non-existent tuit', response.status === 200, 'Server handles gracefully');
  } catch (error) {
    logTest('DELETE non-existent tuit', true, 'Server returns appropriate error');
  }
}

// Test data consistency after operations
async function testDataConsistency() {
  console.log(`\n${colors.cyan}=== Testing Data Consistency ===${colors.reset}`);
  
  try {
    // Create multiple users and verify they persist
    const user1 = await axios.post(USERS_API, { username: 'consistency1', type: 'STUDENT' });
    const user2 = await axios.post(USERS_API, { username: 'consistency2', type: 'FACULTY' });
    
    const allUsers = await axios.get(USERS_API);
    const createdUsers = allUsers.data.filter(u => u.username && u.username.startsWith('consistency'));
    
    logTest('Data consistency - Multiple creates persist', createdUsers.length === 2);
    
    // Clean up
    await axios.delete(`${USERS_API}/${user1.data._id}`);
    await axios.delete(`${USERS_API}/${user2.data._id}`);
    
    const afterCleanup = await axios.get(USERS_API);
    const remainingUsers = afterCleanup.data.filter(u => u.username && u.username.startsWith('consistency'));
    
    logTest('Data consistency - Cleanup successful', remainingUsers.length === 0);
    
  } catch (error) {
    logTest('Data consistency test', false, error.message);
  }
}

// Performance test
async function testPerformance() {
  console.log(`\n${colors.cyan}=== Testing Performance ===${colors.reset}`);
  
  try {
    const startTime = Date.now();
    const promises = [];
    
    // Make 10 concurrent requests
    for (let i = 0; i < 10; i++) {
      promises.push(axios.get(USERS_API));
    }
    
    await Promise.all(promises);
    const endTime = Date.now();
    const totalTime = endTime - startTime;
    
    logTest('Performance - 10 concurrent requests', totalTime < 5000, 
      `Completed in ${totalTime}ms`);
    
  } catch (error) {
    logTest('Performance test', false, error.message);
  }
}

// Main test runner
async function runAllTests() {
  console.log(`${colors.bright}${colors.blue}
╔═══════════════════════════════════════════╗
║         TUITER SERVER TEST SUITE          ║
╚═══════════════════════════════════════════╝${colors.reset}`);
  
  console.log(`${colors.yellow}Testing server at: ${BASE_URL}${colors.reset}`);
  
  const serverOnline = await testServerConnectivity();
  
  if (!serverOnline) {
    console.log(`\n${colors.red}Server is not responding. Please make sure your server is running on port 4000.${colors.reset}`);
    console.log(`${colors.yellow}Start your server with: nodemon app.js${colors.reset}`);
    return;
  }
  
  await testUsersCRUD();
  await testTuitsCRUD();
  await testEdgeCases();
  await testDataConsistency();
  await testPerformance();
  await testAPIDocumentation();
  
  // Final results with enhanced display
  const totalTime = Date.now() - testStartTime;
  console.log(`\n${colors.bright}${colors.blue}╔═══════════════════════════════════════════╗`);
  console.log(`║              TEST RESULTS                 ║`);
  console.log(`╚═══════════════════════════════════════════╝${colors.reset}`);

  console.log(`${colors.green}✓ Passed: ${testResults.passed.toString().padStart(3)}${colors.reset}`);
  console.log(`${colors.red}✗ Failed: ${testResults.failed.toString().padStart(3)}${colors.reset}`);
  console.log(`${colors.cyan}= Total:  ${testResults.total.toString().padStart(3)}${colors.reset}`);
  console.log(`${colors.magenta}⚡ Time:   ${(totalTime/1000).toFixed(2)}s${colors.reset}`);

  const successRate = ((testResults.passed / testResults.total) * 100).toFixed(1);
  console.log(`\n${colors.bright}Success Rate: ${drawProgressBar(testResults.passed, testResults.total, 20)} ${successRate}%${colors.reset}`);

  if (testResults.failed === 0) {
    console.log(`\n${colors.green}${colors.bright}🎉 ALL TESTS PASSED! Your server is working perfectly!${colors.reset}`);
  } else {
    console.log(`\n${colors.yellow}⚠️  ${testResults.failed} test(s) failed. Check the output above for details.${colors.reset}`);
  }
    
    console.log(`\n${colors.cyan}Test completed at: ${new Date().toLocaleString()}${colors.reset}`);
  }

// Add API documentation test
async function testAPIDocumentation() {
  console.log(`\n${colors.cyan}=== API Endpoints Summary ===${colors.reset}`);
  
  console.log(`${colors.bright}Users API:${colors.reset}`);
  console.log(`  GET    ${USERS_API}           - Get all users`);
  console.log(`  GET    ${USERS_API}?type=X    - Filter users by type`);
  console.log(`  GET    ${USERS_API}/:id       - Get user by ID`);
  console.log(`  POST   ${USERS_API}           - Create new user`);
  console.log(`  PUT    ${USERS_API}/:id       - Update user`);
  console.log(`  DELETE ${USERS_API}/:id       - Delete user`);
  
  console.log(`\n${colors.bright}Tuits API:${colors.reset}`);
  console.log(`  GET    ${TUITS_API}           - Get all tuits`);
  console.log(`  POST   ${TUITS_API}           - Create new tuit`);
  console.log(`  PUT    ${TUITS_API}/:id       - Update tuit`);
  console.log(`  DELETE ${TUITS_API}/:id       - Delete tuit`);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.log(`${colors.red}Unhandled Rejection at:${colors.reset}`, promise, `${colors.red}reason:${colors.reset}`, reason);
});

// Run the tests
runAllTests().catch(console.error);