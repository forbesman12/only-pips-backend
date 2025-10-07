import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true, 
      index: true 
    },
    trader: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'TraderProfile', 
      required: true, 
      index: true 
    },
    plan: {
      durationMonths: { type: Number, required: true }, // e.g., 1, 3, 6, 12
      price: { type: Number, required: true },           // snapshot of plan at purchase
      description: { type: String }                      // optional
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'cancelled'],
      default: 'active'
    },
    startDate: { 
      type: Date, 
      required: true, 
      default: Date.now 
    },
    endDate: { 
      type: Date, 
      required: true 
    },
    paymentMethod: { 
      type: String, 
      enum: ['card', 'paypal', 'crypto'], 
      required: true 
    },
    paymentId: { type: String } // from payment processor
  },
  { timestamps: true }
);

// Automatically calculate endDate based on plan duration
subscriptionSchema.pre('validate', function(next) {
  if (this.startDate && this.plan && this.plan.durationMonths) {
    const end = new Date(this.startDate);
    end.setMonth(end.getMonth() + this.plan.durationMonths);
    this.endDate = end;
  }
  next();
});

// Automatically expire subscription if past endDate
subscriptionSchema.pre('save', function(next) {
  if (this.endDate && this.endDate < new Date()) {
    this.status = 'expired';
  }
  next();
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);
export default Subscription;
