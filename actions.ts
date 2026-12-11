'use server';

import { neon } from '@neondatabase/serverless';
import { revalidatePath } from 'next/cache';

const sql = neon(process.env.DATABASE_URL!);

export interface LinkData {
  id: number;
  slug: string;
  url: string;
  visits: number;
  created_at: string;
}

export async function getLinks() {
  try {
    const data = await sql`SELECT * FROM links ORDER BY created_at DESC`;
    return { success: true, data: data as LinkData[] };
  } catch (error: any) {
    console.error('Fetch Error:', error);
    // Return empty list but log error to Vercel logs
    return { success: false, data: [] };
  }
}

export async function createLink(formData: FormData) {
  const originalUrl = formData.get('url') as string;
  let slug = formData.get('slug') as string;

  if (!originalUrl || !slug) return { error: 'Missing fields' };
  
  slug = slug.trim().replace(/[^a-zA-Z0-9-_]/g, '-');

  try {
    await sql`
      INSERT INTO links (slug, url) 
      VALUES (${slug}, ${originalUrl})
    `;
    revalidatePath('/'); 
    return { success: true };
  } catch (error: any) {
    console.error("FULL DB ERROR:", error);
    
    // --- SPECIAL DEBUGGING LINES ---
    // If table is missing:
    if (error.message.includes('relation "links" does not exist')) {
        return { error: "CRITICAL: Table 'links' not found. Run the SQL in Neon!" };
    }
    // If password is wrong:
    if (error.code === '28P01') {
        return { error: "Auth Failed: Check Vercel Environment Variables password." };
    }
    // If slug is taken:
    if (error.code === '23505') {
      return { error: 'This short name is already taken.' };
    }
    
    // Show the raw error message to help us debug
    return { error: `DB Error: ${error.message}` };
  }
}

export async function deleteLink(id: number) {
  try {
    await sql`DELETE FROM links WHERE id = ${id}`;
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to delete' };
  }
}

export async function updateLink(id: number, newUrl: string, newSlug: string) {
    try {
        await sql`UPDATE links SET url = ${newUrl}, slug = ${newSlug} WHERE id = ${id}`;
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        return { error: 'Failed to update' };
    }
}
