import path from 'path'
import { fileURLToPath } from 'url'
import { loadEnvConfig } from '@next/env'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Load env from project root using Next.js env loader
loadEnvConfig(path.resolve(dirname, '..'))

import { getPayload } from 'payload'
import configPromise from './payload.config'

const questions = [
  {
    question: 'What is my favourite season of the year?',
    options: ['Spring', 'Summer', 'Autumn', 'Winter'],
    correctIndex: 2,
  },
  {
    question: 'Which hobby do I spend the most time on outside of work?',
    options: ['Gaming', 'Reading', 'Cooking', 'Hiking'],
    correctIndex: 0,
  },
  {
    question: 'What type of music do I listen to most often?',
    options: ['Pop', 'Hip-hop', 'Classical', 'Rock'],
    correctIndex: 3,
  },
  {
    question: 'Which of these foods would I never turn down?',
    options: ['Sushi', 'Pizza', 'Tacos', 'Burgers'],
    correctIndex: 1,
  },
  {
    question: 'What is my go-to morning drink?',
    options: ['Tea', 'Coffee', 'Orange juice', 'Water'],
    correctIndex: 1,
  },
  {
    question: 'Which describes my sleep schedule best?',
    options: ['Early bird', 'Night owl', 'No schedule', 'Changes weekly'],
    correctIndex: 1,
  },
  {
    question: 'What kind of movies do I prefer?',
    options: ['Horror', 'Comedy', 'Sci-fi', 'Drama'],
    correctIndex: 2,
  },
  {
    question: 'Which social platform do I use most?',
    options: ['Instagram', 'Twitter / X', 'TikTok', 'Reddit'],
    correctIndex: 3,
  },
  {
    question: 'What is my favourite way to spend a weekend afternoon?',
    options: ['Watching a show', 'Going outdoors', 'Meeting friends', 'Working on a project'],
    correctIndex: 3,
  },
  {
    question: 'Which best describes my work style?',
    options: ['Planner', 'Spontaneous', 'Detail-oriented', 'Big-picture thinker'],
    correctIndex: 2,
  },
  {
    question: 'What pet would I most want to own?',
    options: ['Dog', 'Cat', 'Bird', 'No pet'],
    correctIndex: 0,
  },
  {
    question: 'Which city would I most love to live in?',
    options: ['Tokyo', 'New York', 'London', 'Barcelona'],
    correctIndex: 0,
  },
  {
    question: 'What is my biggest fear?',
    options: ['Heights', 'Failure', 'Spiders', 'Loneliness'],
    correctIndex: 1,
  },
  {
    question: 'What programming language do I use the most?',
    options: ['Python', 'TypeScript', 'Go', 'Rust'],
    correctIndex: 1,
  },
  {
    question: 'Which best describes my sense of humour?',
    options: ['Dry / sarcastic', 'Silly / random', 'Dark', 'Pun-based'],
    correctIndex: 0,
  },
  {
    question: 'What is my favourite meal of the day?',
    options: ['Breakfast', 'Lunch', 'Dinner', 'Late-night snack'],
    correctIndex: 2,
  },
  {
    question: 'Which fictional universe would I most want to visit?',
    options: ['Star Wars', 'Middle-earth', 'Harry Potter', 'The Matrix'],
    correctIndex: 1,
  },
  {
    question: 'What do I value most in a friendship?',
    options: ['Loyalty', 'Humour', 'Honesty', 'Shared interests'],
    correctIndex: 2,
  },
  {
    question: 'Which of these words best describes me?',
    options: ['Curious', 'Ambitious', 'Calm', 'Energetic'],
    correctIndex: 0,
  },
  {
    question: 'What is my dream travel destination?',
    options: ['Kyoto, Japan', 'Santorini, Greece', 'Patagonia, Argentina', 'Iceland'],
    correctIndex: 3,
  },
]

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to run seed script in production.')
    process.exit(1)
  }

  const force = process.argv.includes('--force')
  const payload = await getPayload({ config: configPromise })

  const existing = await payload.find({ collection: 'questions', limit: 100, overrideAccess: true })
  if (existing.docs.length > 0 && !force) {
    console.error(
      `Found ${existing.docs.length} existing questions. Aborting to prevent data loss. Re-run with --force to overwrite.`
    )
    process.exit(1)
  }

  console.log('Clearing existing questions...')
  await Promise.all(
    existing.docs.map((q) =>
      payload.delete({ collection: 'questions', id: q.id, overrideAccess: true }),
    ),
  )

  console.log('Inserting 20 questions...')
  const levels = ['easy', 'medium', 'hard'] as const
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i]
    const difficulty = levels[i % levels.length]
    await payload.create({
      collection: 'questions',
      data: {
        question: q.question,
        difficulty,
        options: q.options.map((text) => ({ text })),
        correctIndex: q.correctIndex,
      },
      overrideAccess: true,
    })
  }

  console.log('Done. 20 questions seeded.')
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
