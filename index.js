const express = require("express");
const cors = require("cors");

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 3000;

//middleware
app.use(cors());
app.use(express.json());

// username: tourBengal
// pass: SUKVKO8B3tQTPZhw

const uri =
  "mongodb+srv://tourBengal:SUKVKO8B3tQTPZhw@cluster0.rmwu2kp.mongodb.net/?appName=Cluster0";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("Tour Bengal server is running...");
});

async function run() {
  try {
    // Connect the client to the server
    //await client.connect();

    const tourBengalDB = client.db("tourBengalDB");
    const usersCollection = tourBengalDB.collection("users");
    const tourBengalCollection = tourBengalDB.collection("tourPackages");
    const bookingsCollection = tourBengalDB.collection("bookings");
    const messagesCollection = tourBengalDB.collection("contactMessages");


    app.post("/users", async(req, res) => {
      const email = req.body.email;

      const userExist = await usersCollection.findOne({email});

      if(userExist) {
         return res
          .status(200)
          .send({ message: "User already exists", inserted: false });
      }

      const user = req.body;
      const result = await usersCollection.insertOne(user);
      res.send(result);
    });

    app.get("/packages", async (req, res) => {
      const cursor = tourBengalCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // for single data
    app.get("/packages/:id", async (req, res) => {
      const id = req.params.id;
      console.log("need package with id", id);
      const query = { _id: new ObjectId(id) };
      const result = await tourBengalCollection.findOne(query);
      res.send(result);
    });

    // add database related apis
    app.post("/packages", async (req, res) => {
      console.log("data in the server", req.body);
      const newPackage = req.body;

      const result = await tourBengalCollection.insertOne(newPackage);
      res.send(result);
    });

    app.patch("/packages/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const updatedPackage = req.body;
        console.log("to update", id, updatedPackage);

        const query = { _id: new ObjectId(id) };
        const update = {
          $set: {
            title: updatedPackage.title,
            shortDescription: updatedPackage.shortDescription,
            coverImage: updatedPackage.coverImage,
            regularPrice: updatedPackage.regularPrice,
            currentPrice: updatedPackage.currentPrice,
            information: updatedPackage.information,
            tourPlan: updatedPackage.tourPlan,
            gallery: updatedPackage.gallery,
          },
        };
        const result = await tourBengalCollection.updateOne(query, update);
        res.send(result);
      } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Update failed" });
      }
    });

    app.delete("/packages/:id", async (req, res) => {
      const id = req.params.id;
      console.log("to be deleted", id);
      const query = { _id: new ObjectId(id) };
      const result = await tourBengalCollection.deleteOne(query);
      res.send(result);
    });

    // Bookings apis

    app.get("/bookings", async (req, res) => {
      const cursor = bookingsCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.post("/bookings", async (req, res) => {
      const newBooking = req.body;
      const result = await bookingsCollection.insertOne(newBooking);
      res.send(result);
    });

    app.delete("/bookings/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bookingsCollection.deleteOne(query);
      res.send(result);
    });

    // Server-side API for handling contact messages

    // Fetch all contact messages
    app.get("/contactMessages", async (req, res) => {
      const cursor = messagesCollection.find(); // You can create a new collection for contact messages if needed
      const result = await cursor.toArray();
      res.send(result);
    });

    // Post a new contact message
    app.post("/contactMessages", async (req, res) => {
      const newMessage = req.body;
      const result = await messagesCollection.insertOne(newMessage); // Insert into contactMessages collection
      res.send(result);
    });

    // Delete contact message
    app.delete("/contactMessages/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await messagesCollection.deleteOne(query);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    // console.log(
    //   "Pinged your deployment. You successfully connected to MongoDB!",
    // );
  } finally {
    // Ensures that the client will close when you finish/error;
    //await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
