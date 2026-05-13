type ResponseData = {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
};

export function jsonResponse(data: ResponseData, status: number = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function errorResponse(message: string, status: number = 400) {
  return jsonResponse({ success: false, error: message }, status);
}

export function successResponse(data?: any, message: string = 'Success') {
  return jsonResponse({ success: true, data, message }, 200);
}