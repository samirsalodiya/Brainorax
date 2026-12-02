type RouteTimer = {
  measure<T>(name: string, operation: () => PromiseLike<T> | T): Promise<T>;
};

/** Adds safe server timing headers and structured duration logs to API routes. */
export function withRouteTiming<TRequest extends Request>(
  route: string,
  handler: (request: TRequest, timer: RouteTimer) => Promise<Response>,
) {
  return async (request: TRequest) => {
    const startedAt = performance.now();
    const stages: Array<{ name: string; durationMs: number }> = [];
    const timer: RouteTimer = {
      async measure<T>(name: string, operation: () => PromiseLike<T> | T) {
        const stageStartedAt = performance.now();
        try {
          return await operation();
        } finally {
          stages.push({ name, durationMs: Math.round(performance.now() - stageStartedAt) });
        }
      },
    };

    let status = 500;
    try {
      const response = await handler(request, timer);
      status = response.status;
      const totalMs = Math.round(performance.now() - startedAt);
      const serverTiming = [
        ...stages.map((stage) => `${stage.name};dur=${stage.durationMs}`),
        `app;dur=${totalMs}`,
      ].join(", ");
      response.headers.set("Server-Timing", serverTiming);
      return response;
    } finally {
      console.info("[route-timing]", JSON.stringify({
        route,
        method: request.method,
        status,
        durationMs: Math.round(performance.now() - startedAt),
        stages,
      }));
    }
  };
}
