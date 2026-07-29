import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');
const COMMENTS_FILE = path.join(DATA_DIR, 'comments.json');

// Initialize the database directory and empty files if they don't exist
const connectDB = async () => {
  try {
    // Create data directory
    await fs.mkdir(DATA_DIR, { recursive: true });

    // Initialize files if they don't exist
    const initFile = async (filePath) => {
      try {
        await fs.access(filePath);
      } catch {
        await fs.writeFile(filePath, JSON.stringify([], null, 2));
      }
    };

    await initFile(USERS_FILE);
    await initFile(POSTS_FILE);
    await initFile(COMMENTS_FILE);

    console.log('Local File Database Initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize local file database:', error.message);
    process.exit(1);
  }
};

// Generic read helper
const readData = async (filePath) => {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return [];
  }
};

// Generic write helper
const writeData = async (filePath, data) => {
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing to ${filePath}:`, error.message);
    throw error;
  }
};

// User Operations
export const getUsers = () => readData(USERS_FILE);
export const saveUsers = (users) => writeData(USERS_FILE, users);

// Post Operations
export const getPosts = () => readData(POSTS_FILE);
export const savePosts = (posts) => writeData(POSTS_FILE, posts);

// Comment Operations
export const getComments = () => readData(COMMENTS_FILE);
export const saveComments = (comments) => writeData(COMMENTS_FILE, comments);

export default connectDB;
