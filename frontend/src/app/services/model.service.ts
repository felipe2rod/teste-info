import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Model } from '../models/model.model';

import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ModelService {
    private apiUrl = `${environment.apiUrl}/models`;

    constructor(private http: HttpClient) { }

    getAll(brandId?: string): Observable<Model[]> {
        const url = brandId ? `${this.apiUrl}?brandId=${brandId}` : this.apiUrl;
        return this.http.get<Model[]>(url);
    }

    getById(id: string): Observable<Model> {
        return this.http.get<Model>(`${this.apiUrl}/${id}`);
    }

    create(model: { nome: string; brandId: string }): Observable<Model> {
        return this.http.post<Model>(this.apiUrl, model);
    }

    update(id: string, model: Partial<Model>): Observable<Model> {
        return this.http.patch<Model>(`${this.apiUrl}/${id}`, model);
    }

    delete(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
