import mongoose from 'mongoose';

let connectionPromise;

const connectDB = async () => {
	if (mongoose.connection.readyState === 1) return mongoose.connection;
	if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured.');
	if (!connectionPromise) {
		connectionPromise = mongoose.connect(process.env.MONGO_URI, {
			dbName: process.env.MONGO_DATABASE
		}).then(conn => {
			console.log(`MongoDB connected: ${conn.connection.host}`);
			return conn.connection;
		}).catch(error => {
			connectionPromise = undefined;
			throw error;
		});
	}
	return connectionPromise;
};

export default connectDB;
