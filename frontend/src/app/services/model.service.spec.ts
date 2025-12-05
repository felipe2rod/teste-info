import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ModelService } from './model.service';
import { Model } from '../models/model.model';
import { environment } from '../../environments/environment';

describe('ModelService', () => {
    let service: ModelService;
    let httpMock: HttpTestingController;
    const apiUrl = `${environment.apiUrl}/models`;

    const mockModel: Model = {
        id: '1',
        nome: 'Civic',
        brandId: 'brand-1',
        brand: {
            id: 'brand-1',
            nome: 'Honda',
            pais: 'Japão',
            createdAt: '2023-01-01T00:00:00.000Z',
            updatedAt: '2023-01-01T00:00:00.000Z'
        },
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z'
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [ModelService]
        });
        service = TestBed.inject(ModelService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('getAll', () => {
        it('should return all models when no brandId is provided', () => {
            const mockModels: Model[] = [mockModel];

            service.getAll().subscribe(models => {
                expect(models).toEqual(mockModels);
                expect(models.length).toBe(1);
            });

            const req = httpMock.expectOne(apiUrl);
            expect(req.request.method).toBe('GET');
            req.flush(mockModels);
        });

        it('should return filtered models when brandId is provided', () => {
            const mockModels: Model[] = [mockModel];

            service.getAll('brand-1').subscribe(models => {
                expect(models).toEqual(mockModels);
                expect(models.length).toBe(1);
            });

            const req = httpMock.expectOne(`${apiUrl}?brandId=brand-1`);
            expect(req.request.method).toBe('GET');
            req.flush(mockModels);
        });

        it('should return an empty array when no models exist', () => {
            service.getAll().subscribe(models => {
                expect(models).toEqual([]);
            });

            const req = httpMock.expectOne(apiUrl);
            req.flush([]);
        });

        it('should handle HTTP error', () => {
            service.getAll().subscribe({
                next: () => fail('should have failed'),
                error: (error) => {
                    expect(error.status).toBe(500);
                }
            });

            const req = httpMock.expectOne(apiUrl);
            req.flush('Error', { status: 500, statusText: 'Server Error' });
        });
    });

    describe('getById', () => {
        it('should return a single model', () => {
            service.getById('1').subscribe(model => {
                expect(model).toEqual(mockModel);
                expect(model.id).toBe('1');
            });

            const req = httpMock.expectOne(`${apiUrl}/1`);
            expect(req.request.method).toBe('GET');
            req.flush(mockModel);
        });

        it('should handle 404 error', () => {
            service.getById('999').subscribe({
                next: () => fail('should have failed'),
                error: (error) => {
                    expect(error.status).toBe(404);
                }
            });

            const req = httpMock.expectOne(`${apiUrl}/999`);
            req.flush('Not found', { status: 404, statusText: 'Not Found' });
        });
    });

    describe('create', () => {
        it('should create a new model', () => {
            const newModel = { nome: 'Accord', brandId: 'brand-1' };

            service.create(newModel).subscribe(model => {
                expect(model.nome).toBe(newModel.nome);
                expect(model.brandId).toBe(newModel.brandId);
            });

            const req = httpMock.expectOne(apiUrl);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(newModel);
            req.flush({ ...mockModel, ...newModel });
        });

        it('should handle validation error', () => {
            const invalidModel = { nome: '', brandId: '' };

            service.create(invalidModel).subscribe({
                next: () => fail('should have failed'),
                error: (error) => {
                    expect(error.status).toBe(400);
                }
            });

            const req = httpMock.expectOne(apiUrl);
            req.flush('Validation error', { status: 400, statusText: 'Bad Request' });
        });
    });

    describe('update', () => {
        it('should update a model', () => {
            const updateData = { nome: 'Civic Updated' };
            const updatedModel = { ...mockModel, ...updateData };

            service.update('1', updateData).subscribe(model => {
                expect(model.nome).toBe('Civic Updated');
            });

            const req = httpMock.expectOne(`${apiUrl}/1`);
            expect(req.request.method).toBe('PATCH');
            expect(req.request.body).toEqual(updateData);
            req.flush(updatedModel);
        });

        it('should handle 404 error', () => {
            service.update('999', { nome: 'Test' }).subscribe({
                next: () => fail('should have failed'),
                error: (error) => {
                    expect(error.status).toBe(404);
                }
            });

            const req = httpMock.expectOne(`${apiUrl}/999`);
            req.flush('Not found', { status: 404, statusText: 'Not Found' });
        });
    });

    describe('delete', () => {
        it('should delete a model', () => {
            service.delete('1').subscribe(response => {
                expect(response).toBeNull();
            });

            const req = httpMock.expectOne(`${apiUrl}/1`);
            expect(req.request.method).toBe('DELETE');
            req.flush(null);
        });

        it('should handle 404 error', () => {
            service.delete('999').subscribe({
                next: () => fail('should have failed'),
                error: (error) => {
                    expect(error.status).toBe(404);
                }
            });

            const req = httpMock.expectOne(`${apiUrl}/999`);
            req.flush('Not found', { status: 404, statusText: 'Not Found' });
        });
    });
});
