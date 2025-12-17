import { Pool } from 'pg';
import { Kafka, Consumer } from 'kafkajs';
import axios from 'axios';
import { generateTestToken } from '../support/test-auth';

describe('Journal Events API', () => {
  let pool: Pool;
  let kafka: Kafka;
  let consumer: Consumer;
  const testUserId = 'journal-events-test-user-' + Date.now();
  const receivedEvents: any[] = [];
  const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';
  let authToken: string;

  beforeAll(async () => {
    // Initialize database connection pool
    pool = new Pool({
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      host: process.env.POSTGRES_HOST,
      port: parseInt(process.env.POSTGRES_PORT, 10),
      database: process.env.POSTGRES_DB,
    });

    // Create a test user
    await pool.query(
      `INSERT INTO "user" ("userId")
       VALUES ($1)`,
      [testUserId]
    );

    // Generate auth token for API requests
    authToken = generateTestToken(testUserId);

    // Setup Kafka consumer to verify events
    kafka = new Kafka({
      clientId: 'test-consumer',
      brokers: (process.env.KAFKA_BROKERS || 'localhost:9093').split(','),
    });

    consumer = kafka.consumer({ groupId: 'test-group-' + Date.now() });
    await consumer.connect();
    await consumer.subscribe({ topic: 'journal.events', fromBeginning: false });

    // Start consuming messages
    await consumer.run({
      eachMessage: async ({ message }) => {
        const event = JSON.parse(message.value!.toString());
        receivedEvents.push(event);
      },
    });

    // Wait a bit for consumer to be ready
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }, 30000);

  afterAll(async () => {
    // Clean up test data
    await pool.query('DELETE FROM "journal" WHERE "userId" = $1', [testUserId]);
    await pool.query('DELETE FROM "user" WHERE "userId" = $1', [testUserId]);
    await pool.end();

    // Disconnect Kafka consumer
    if (consumer) {
      await consumer.disconnect();
    }
  }, 30000);

  describe('Journal Creation Event Publishing', () => {
    it('should publish JOURNAL_CREATED event to Kafka when journal is created', async () => {
      const title = 'Test Journal';
      const body = 'This is a test journal entry';

      // Create journal via API to trigger event publishing
      const response = await axios.post(
        `${API_BASE_URL}/journals`,
        { title, body },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const journalId = response.data.journalId;

      // Wait for event to be published and consumed
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // Find the event for this journal
      const journalEvent = receivedEvents.find(
        (event) => event.payload?.journalId === journalId
      );

      expect(journalEvent).toBeDefined();
      expect(journalEvent.eventType).toBe('JOURNAL_CREATED');
      expect(journalEvent.eventId).toBeDefined();
      expect(journalEvent.timestamp).toBeDefined();
      expect(journalEvent.version).toBe('1.0');
      expect(journalEvent.payload.userId).toBe(testUserId);
      expect(journalEvent.payload.journalId).toBe(journalId);
      expect(journalEvent.payload.title).toBe(title);
      expect(journalEvent.payload.createdAt).toBeDefined();
    }, 10000);

    it('should have event with valid structure', async () => {
      // Create journal via API
      const response = await axios.post(
        `${API_BASE_URL}/journals`,
        { title: 'Structure Test', body: 'Testing event structure' },
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const journalId = response.data.journalId;

      // Wait for event
      await new Promise((resolve) => setTimeout(resolve, 3000));

      const journalEvent = receivedEvents.find(
        (event) => event.payload?.journalId === journalId
      );

      expect(journalEvent).toBeDefined();

      // Validate event structure
      expect(typeof journalEvent.eventId).toBe('string');
      expect(journalEvent.eventId.length).toBeGreaterThan(0);
      expect(typeof journalEvent.eventType).toBe('string');
      expect(typeof journalEvent.timestamp).toBe('string');
      expect(new Date(journalEvent.timestamp).getTime()).toBeGreaterThan(0);
      expect(typeof journalEvent.version).toBe('string');
      expect(typeof journalEvent.payload).toBe('object');
      expect(typeof journalEvent.payload.userId).toBe('string');
      expect(typeof journalEvent.payload.journalId).toBe('string');
    }, 10000);

    it('should publish event even if it is the first journal for user', async () => {
      const newUserId = 'first-journal-user-' + Date.now();

      // Create new user
      await pool.query(
        `INSERT INTO "user" ("userId")
         VALUES ($1)`,
        [newUserId]
      );

      // Generate token for new user
      const newUserToken = generateTestToken(newUserId);

      // Create first journal via API
      const response = await axios.post(
        `${API_BASE_URL}/journals`,
        { title: 'First Journal', body: 'My first entry' },
        {
          headers: {
            Authorization: `Bearer ${newUserToken}`,
          },
        }
      );

      const journalId = response.data.journalId;

      // Wait for event
      await new Promise((resolve) => setTimeout(resolve, 3000));

      const journalEvent = receivedEvents.find(
        (event) => event.payload?.journalId === journalId
      );

      expect(journalEvent).toBeDefined();
      expect(journalEvent.eventType).toBe('JOURNAL_CREATED');
      expect(journalEvent.payload.userId).toBe(newUserId);

      // Clean up
      await pool.query('DELETE FROM "journal" WHERE "userId" = $1', [newUserId]);
      await pool.query('DELETE FROM "user" WHERE "userId" = $1', [newUserId]);
    }, 10000);
  });
});
