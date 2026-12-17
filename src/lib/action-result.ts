/** What every admin server action returns to the form that called it. */
export type ActionResult = { ok: boolean; message: string; errors?: string[] };
