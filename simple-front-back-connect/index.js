const express = require('express');
const fs = require('fs');
const cors = require('cors')
const users = require('./MOCK_DATA.json')


const app = express();
const port = 8000;
app.use(cors());
app.use(express.urlencoded({extented: false}));

app.use((req, res , next) => {
  console.log("mdw 1");
  next();
})


app.use((req, res , next) => {
  console.log("mdw 2");
  return res.end('hy');
})

app.get('/api/users' , (req , res) => {
    return res.json(users)
})

app.get('/api/users/:id' , (req , res) => {
    const id = Number(req.params.id);
    const user = users.find((user) => user.id === id); 
    return res.json(user)
})

app.post('/api/users' , (req , res) => {
    const body = req.body;
    users.push({...body , id: users.length + 1});
    fs.writeFile("./MOCK_DATA.json" , JSON.stringify(users) ,  (err , data) => {
        return res.json({status: "success" , id: users.length})
    })
    return res.json({status: "pending"});
});


app.patch('/api/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const userIndex = users.findIndex((user) => user.id === id);

  if (userIndex === -1) return res.status(404).json({ message: "User not found" });

  // Merge existing user with new data from body
  users[userIndex] = { ...users[userIndex], ...req.body };

  res.json({ message: "User updated", user: users[userIndex] });
});


app.delete('/api/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const initialLength = users.length;
  users = users.filter((user) => user.id !== id);

  if (users.length === initialLength) return res.status(404).json({ message: "User not found" });

  res.json({ message: "User deleted" });
});


app.listen(port , () => console.log('server working'));