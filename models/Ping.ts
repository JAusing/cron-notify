import mongoose, { type InferSchemaType, type Model } from "mongoose";

const pingSchema = new mongoose.Schema(
  {
    // 呼叫 API 的時間
    calledAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true },
);

export type PingDoc = InferSchemaType<typeof pingSchema>;

export const Ping: Model<PingDoc> =
  (mongoose.models.Ping as Model<PingDoc>) ||
  mongoose.model<PingDoc>("Ping", pingSchema);
