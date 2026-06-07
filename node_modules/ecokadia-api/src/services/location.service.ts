import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { locations } from '../db/schema/index.js';

export class LocationService {
  static async list(filters?: { type?: string }) {
    return await db.query.locations.findMany({
      where: filters?.type ? eq(locations.type, filters.type) : undefined
    });
  }
}
