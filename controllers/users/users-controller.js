import usersData from './users.js';
let users = [...usersData];
let usersArray = users;

const UsersController = (app) => {
  app.get('/api/users', findUsers);
  app.get('/api/users/:uid', findUserById);
  app.post('/api/users', createUser);
  app.delete('/api/users/:uid', deleteUser);
  app.put('/api/users/:uid', updateUser);
};

const findUsers = (req, res) => {
  const type = req.query.type;
  if(type) {
    const usersOfType = usersArray.filter(u => u.type === type);
    res.json(usersOfType);
    return;
  }
  res.json(usersArray);
};

const findUserById = (req, res) => {
  const userId = req.params.uid;
  const user = users.find(u => u._id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user);
};

const createUser = (req, res) => {
  const newUser = req.body;
  newUser._id = (new Date()).getTime() + '';
  users.push(newUser);
  res.json(newUser);
};

const deleteUser = (req, res) => {
  const userId = req.params['uid'];
  usersArray = usersArray.filter(usr => usr._id !== userId);
  res.sendStatus(200);
};

const updateUser = (req, res) => {
  const userId = req.params['uid'];
  const updates = req.body;
  usersArray = usersArray.map((usr) =>
    usr._id === userId ? {...usr, ...updates} : usr
  );
  res.sendStatus(200);
};

export default UsersController;