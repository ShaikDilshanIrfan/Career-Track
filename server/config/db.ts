import mongoose from 'mongoose';

let mongoConnected = false;

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export async function connectDB(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    mongoConnected = false;
    console.info(
      '[CareerTrack] MONGODB_URI not set. Using local JSON file persistence (server/data/applications.json).'
    );
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    console.info(
      `[CareerTrack] MongoDB connected: ${mongoose.connection.host}`
    );
    return true;
  } catch (error) {
    mongoConnected = false;
    const message =
      error instanceof Error ? error.message : 'Unknown connection error';
    console.error(`[CareerTrack] MongoDB connection failed: ${message}`);
    console.info(
      '[CareerTrack] Falling back to local JSON persistence so the application remains available.'
    );
    return false;
  }
}
