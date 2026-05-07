/**
 * Represents a persona in the system.
 * This interface aligns with the API contract for persona objects.
 */
export interface Persona {
  persona_id: string;
  name: string;
  image_url: string;
  voice_url: string;
  description?: string;
  category?: string;
}
