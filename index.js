const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');


app.use(cors());
app.use(express.json());

// coffee_monster



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.v9x5iie.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const coffeeCollection = client.db('coffeeDB').collection('coffee');

    // getting all data from the db
    app.get('/coffees', async (req, res) => {
      // const cursor = coffeeCollection.find();
      // const result = await cursor.toArray();

      const result = await coffeeCollection.find().toArray(); // tells mongodb to find data and stores them
      res.send(result)
    })

    // getting one data from the db
    app.get('/coffees/:id', async (req, res) => {
      const id = req.params.id; // Getting the stringed id from the URL
      const query = { _id: new ObjectId(id) }; // Converting the stringified id into mongodb ObjectId
      const result = await coffeeCollection.findOne(query); // Commanding mongodb to find the data and store here
      res.send(result) // sending the data to the client
    })

    app.post('/coffees', async (req, res) => {
      const newCoffee = req.body;
      console.log(newCoffee);
      const result = await coffeeCollection.insertOne(newCoffee) // sending data to mongodb where mongodb adds a unique _id and the _id stores here only
      res.send(result)
    })

    app.put('/coffees/:id', async(req,res)=>{
      const id = req.params.id; // Getting the stringed id from the URL
      const filter ={_id: new ObjectId(id)} // converting the stringified id into mongodb objectId
      const options = {upsert: true}
      const updatedCoffee = req.body; // getting the updated form data as an object
      const updatedDoc = {
        $set: updatedCoffee 
      }

      const result = await coffeeCollection.updateOne(filter, updatedDoc, options) // Commanding to impose the changed value in the db and send a confirmation message.

      res.send(result) // sending the confirmation message to the client
    })

    app.delete('/coffees/:id', async (req, res) => {

      const id = req.params.id; //  Storing the stringed id from the URL
      const query = { _id: new ObjectId(id) } // Converting the stringified id into mongodb ObjectId
      const result = await coffeeCollection.deleteOne(query); // Commanding mongodb to delete the data and storing the confirmation message here
      res.send(result) // sending the confirmation message to the client
    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  }

  finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}

run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Coffe is getting hotter')
});

app.listen(port, () => {
  console.log(`Coffee server is running on port ${port}`);
})