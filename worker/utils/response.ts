import { Context } from "hono";

export function ok(c: Context, payload: Record<string, unknown>, status = 200) {
  return c.json(
    {
      status: true,
      ...payload,
    },
    status as 200
  );
}

export function fail(
  c: Context,
  message: string,
  status = 400,
  extra: Record<string, unknown> = {}
) {
  return c.json(
    {
      status: false,
      message,
      ...extra,
    },
    status as 400
  );
}
