interface ApiResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

const defaultHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Credentials': 'true',
};

export function success(data: unknown, statusCode = 200): ApiResponse {
  return {
    statusCode,
    headers: defaultHeaders,
    body: JSON.stringify({ data }),
  };
}

export function created(data: unknown): ApiResponse {
  return success(data, 201);
}

export function badRequest(message: string): ApiResponse {
  return {
    statusCode: 400,
    headers: defaultHeaders,
    body: JSON.stringify({ error: message }),
  };
}

export function serverError(message = 'Erro interno do servidor'): ApiResponse {
  return {
    statusCode: 500,
    headers: defaultHeaders,
    body: JSON.stringify({ error: message }),
  };
}
