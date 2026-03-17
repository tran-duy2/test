import mongoose from "mongoose";

class MongoClient {
  constructor({ uri }) {
    this.uri = uri;
  }

  async connect() {
    if (!this.uri) {
      throw new Error("MONGODB_URI is not configured");
    }

    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    await mongoose.connect(this.uri);

    return mongoose.connection;
  }

  async disconnect() {
    if (mongoose.connection.readyState === 0) {
      return;
    }

    await mongoose.disconnect();
  }

  isConnected() {
    return mongoose.connection.readyState === 1;
  }
}

export { MongoClient };