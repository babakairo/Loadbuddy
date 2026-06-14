import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Prisma } from '@prisma/client';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

/**
 * Recursively convert Prisma.Decimal → number at the response boundary,
 * preserving Date instances. Money is stored as Decimal(12,2) in the DB;
 * the public API contract exposes plain numbers. This is the only place
 * Decimals are turned into numbers — never mid-calculation.
 */
function serializeDecimals(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Prisma.Decimal.isDecimal(value)) return value.toNumber();
  if (value instanceof Date) return value;
  if (Array.isArray(value)) return value.map(serializeDecimals);
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      out[key] = serializeDecimals(val);
    }
    return out;
  }
  return value;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data: unknown): ApiResponse<T> => {
        const clean = serializeDecimals(data);
        // If the handler already returned a shaped response, pass it through.
        if (clean !== null && typeof clean === 'object' && 'success' in clean) {
          return clean as ApiResponse<T>;
        }
        return { success: true, data: clean as T };
      }),
    );
  }
}
