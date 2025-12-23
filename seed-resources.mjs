import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const seedResources = [
  // Breathing Exercises
  {
    title: "4-7-8 Breathing Technique",
    description: "A calming breathing exercise to reduce anxiety and promote relaxation",
    type: "audio",
    category: "Breathing",
    duration: 300,
    recommendedForStressLevels: "[7,8,9,10]",
    imageUrl: "/images/breathing.jpg",
  },
  {
    title: "Box Breathing for Stress Relief",
    description: "Simple box breathing technique to calm your nervous system",
    type: "video",
    category: "Breathing",
    duration: 600,
    recommendedForStressLevels: "[6,7,8,9]",
    imageUrl: "/images/box-breathing.jpg",
  },
  {
    title: "Deep Belly Breathing",
    description: "Learn proper diaphragmatic breathing for instant relaxation",
    type: "text",
    category: "Breathing",
    duration: 180,
    recommendedForStressLevels: "[5,6,7,8]",
    imageUrl: "/images/belly-breathing.jpg",
  },
  {
    title: "10-Minute Morning Meditation",
    description: "Start your day with a peaceful guided meditation",
    type: "audio",
    category: "Meditation",
    duration: 600,
    recommendedForStressLevels: "[1,2,3,4,5]",
    imageUrl: "/images/morning-meditation.jpg",
  },
  {
    title: "Body Scan Meditation",
    description: "Progressive relaxation through guided body awareness",
    type: "video",
    category: "Meditation",
    duration: 1200,
    recommendedForStressLevels: "[6,7,8,9,10]",
    imageUrl: "/images/body-scan.jpg",
  },
  {
    title: "Mindfulness Meditation for Anxiety",
    description: "Reduce anxiety with this focused mindfulness practice",
    type: "audio",
    category: "Meditation",
    duration: 900,
    recommendedForStressLevels: "[7,8,9,10]",
    imageUrl: "/images/mindfulness.jpg",
  },
  {
    title: "Bedtime Relaxation",
    description: "Prepare your mind and body for restful sleep",
    type: "audio",
    category: "Sleep",
    duration: 1800,
    recommendedForStressLevels: "[1,2,3,4,5]",
    imageUrl: "/images/sleep.jpg",
  },
  {
    title: "Sleep Story: The Peaceful Forest",
    description: "A soothing story to help you drift off to sleep",
    type: "audio",
    category: "Sleep",
    duration: 2400,
    recommendedForStressLevels: "[1,2,3,4,5,6]",
    imageUrl: "/images/sleep-story.jpg",
  },
  {
    title: "Concentration Boost",
    description: "Enhance focus and mental clarity with this guided session",
    type: "audio",
    category: "Focus",
    duration: 900,
    recommendedForStressLevels: "[1,2,3,4]",
    imageUrl: "/images/focus.jpg",
  },
  {
    title: "Productivity Meditation",
    description: "Prepare your mind for deep work and concentration",
    type: "video",
    category: "Focus",
    duration: 600,
    recommendedForStressLevels: "[1,2,3,4,5]",
    imageUrl: "/images/productivity.jpg",
  },
  {
    title: "Gentle Yoga for Stress Relief",
    description: "Slow-paced yoga to release tension and calm your mind",
    type: "video",
    category: "Yoga",
    duration: 1200,
    recommendedForStressLevels: "[5,6,7,8]",
    imageUrl: "/images/yoga.jpg",
  },
  {
    title: "5-Minute Desk Yoga",
    description: "Quick yoga stretches you can do at your desk",
    type: "video",
    category: "Yoga",
    duration: 300,
    recommendedForStressLevels: "[4,5,6,7]",
    imageUrl: "/images/desk-yoga.jpg",
  },
  {
    title: "Ambient Relaxation Music",
    description: "Soothing background music for relaxation and focus",
    type: "audio",
    category: "Music",
    duration: 3600,
    recommendedForStressLevels: "[1,2,3,4,5,6,7]",
    imageUrl: "/images/ambient-music.jpg",
  },
  {
    title: "Nature Sounds: Forest",
    description: "Calming forest sounds for deep relaxation",
    type: "audio",
    category: "Music",
    duration: 3600,
    recommendedForStressLevels: "[1,2,3,4,5,6]",
    imageUrl: "/images/forest-sounds.jpg",
  },
  {
    title: "Anxiety Release Technique",
    description: "Proven techniques to manage and reduce anxiety",
    type: "text",
    category: "Anxiety",
    duration: 600,
    recommendedForStressLevels: "[8,9,10]",
    imageUrl: "/images/anxiety.jpg",
  },
  {
    title: "Panic Attack Management",
    description: "Learn how to handle panic attacks with practical strategies",
    type: "video",
    category: "Anxiety",
    duration: 900,
    recommendedForStressLevels: "[8,9,10]",
    imageUrl: "/images/panic.jpg",
  },
  {
    title: "Progressive Muscle Relaxation",
    description: "Systematically relax your muscles to reduce physical tension",
    type: "audio",
    category: "Relaxation",
    duration: 1200,
    recommendedForStressLevels: "[6,7,8,9]",
    imageUrl: "/images/pmr.jpg",
  },
  {
    title: "Guided Visualization",
    description: "Imagine yourself in a peaceful place with this guided visualization",
    type: "audio",
    category: "Relaxation",
    duration: 900,
    recommendedForStressLevels: "[5,6,7,8,9]",
    imageUrl: "/images/visualization.jpg",
  },
  {
    title: "Mindful Eating",
    description: "Practice mindfulness during meals for better digestion and awareness",
    type: "text",
    category: "Mindfulness",
    duration: 300,
    recommendedForStressLevels: "[1,2,3,4,5]",
    imageUrl: "/images/mindful-eating.jpg",
  },
  {
    title: "Walking Meditation",
    description: "Combine movement and mindfulness with guided walking meditation",
    type: "video",
    category: "Mindfulness",
    duration: 900,
    recommendedForStressLevels: "[1,2,3,4,5,6]",
    imageUrl: "/images/walking.jpg",
  },
];

async function seed() {
  let connection;
  try {
    console.log("🌱 Seeding resources...");
    connection = await mysql.createConnection(process.env.DATABASE_URL);

    for (const resource of seedResources) {
      await connection.execute(
        `INSERT INTO resources (title, description, type, category, duration, recommendedForStressLevels, imageUrl) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          resource.title,
          resource.description,
          resource.type,
          resource.category,
          resource.duration,
          resource.recommendedForStressLevels,
          resource.imageUrl,
        ]
      );
    }

    console.log(`✅ Successfully seeded ${seedResources.length} resources!`);
    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    if (connection) await connection.end();
    process.exit(1);
  }
}

seed();
