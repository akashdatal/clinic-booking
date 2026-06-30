/**
 * In-memory fallback database to ensure the system works out-of-the-box
 * even if a local MongoDB connection is unavailable.
 */

const bcrypt = require('bcryptjs');

global.inMemoryDB = global.inMemoryDB || {
  users: [],
  appointments: []
};

// Seed initial doctors
if (global.inMemoryDB.users.length === 0) {
  const doctors = [
    {
      _id: "6627ac55e1a2f64601111111",
      name: "Sarah Jenkins",
      email: "sarah.jenkins@auraclinic.com",
      password: "hashed_password", // Seed dummy
      role: "doctor",
      phone: "+1 (555) 019-2834",
      specialty: "Cardiology",
      experience: 12,
      rating: 4.9,
      bio: "Dr. Sarah Jenkins is an experienced cardiologist specializing in preventive medicine, heart failure treatment, and advanced echocardiography.",
      avatarUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=250"
    },
    {
      _id: "6627ac55e1a2f64602222222",
      name: "Marcus Chen",
      email: "marcus.chen@auraclinic.com",
      password: "hashed_password",
      role: "doctor",
      phone: "+1 (555) 014-9988",
      specialty: "Pediatrics",
      experience: 8,
      rating: 4.8,
      bio: "Dr. Marcus Chen provides compassionate, comprehensive care for infants, children, and adolescents, with a focus on childhood wellness.",
      avatarUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=250"
    },
    {
      _id: "6627ac55e1a2f64603333333",
      name: "Elena Rostova",
      email: "elena.rostova@auraclinic.com",
      password: "hashed_password",
      role: "doctor",
      phone: "+1 (555) 018-7766",
      specialty: "Dermatology",
      experience: 10,
      rating: 4.7,
      bio: "Dr. Elena Rostova is a board-certified dermatologist specializing in general, surgical, and cosmetic dermatology.",
      avatarUrl: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=250"
    },
    {
      _id: "6627ac55e1a2f64604444444",
      name: "David Vance",
      email: "david.vance@auraclinic.com",
      password: "hashed_password",
      role: "doctor",
      phone: "+1 (555) 012-3344",
      specialty: "General Medicine",
      experience: 15,
      rating: 4.9,
      bio: "Dr. David Vance is a senior general physician dedicated to family health, diagnostic wellness, and chronic disease management.",
      avatarUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=250"
    }
  ];
  
  // Seed hash for backend comparison if they try to log in
  doctors.forEach(async (doc) => {
    const salt = await bcrypt.genSalt(10);
    doc.password = await bcrypt.hash("doctor123", salt);
    global.inMemoryDB.users.push(doc);
  });
}

module.exports = global.inMemoryDB;
