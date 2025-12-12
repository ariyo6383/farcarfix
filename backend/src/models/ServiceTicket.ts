import mongoose, { Schema, Document } from 'mongoose';

export interface IServiceTicket extends Document {
  ticketId: string;
  userId: mongoose.Types.ObjectId;
  mechanicId?: mongoose.Types.ObjectId;
  reportId: mongoose.Types.ObjectId;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  userLocation: {
    type: 'Point';
    coordinates: [number, number];
  };
  mechanicLocation?: {
    type: 'Point';
    coordinates: [number, number];
  };
  issueDescription: string;
  estimatedArrival?: Date;
  actualArrival?: Date;
  completionTime?: Date;
  cost?: number;
  rating?: number;
  feedback?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceTicketSchema: Schema = new Schema(
  {
    ticketId: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mechanicId: {
      type: Schema.Types.ObjectId,
      ref: 'Mechanic',
    },
    reportId: {
      type: Schema.Types.ObjectId,
      ref: 'UserReport',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    userLocation: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    mechanicLocation: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
      },
    },
    issueDescription: {
      type: String,
      required: true,
    },
    estimatedArrival: Date,
    actualArrival: Date,
    completionTime: Date,
    cost: Number,
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    feedback: String,
  },
  {
    timestamps: true,
  }
);

// Indexes
ServiceTicketSchema.index({ ticketId: 1 });
ServiceTicketSchema.index({ userId: 1 });
ServiceTicketSchema.index({ mechanicId: 1 });
ServiceTicketSchema.index({ status: 1 });
ServiceTicketSchema.index({ createdAt: -1 });

export default mongoose.model<IServiceTicket>('ServiceTicket', ServiceTicketSchema);
