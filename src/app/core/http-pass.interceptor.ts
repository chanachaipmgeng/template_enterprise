import { HttpInterceptorFn } from '@angular/common/http';

/** จุดต่ออายุคำขอในอนาคต เช่น ใส่ token หรือรหัสองค์กร */
export const httpPassInterceptor: HttpInterceptorFn = (req, next) => next(req);
