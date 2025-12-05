import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BrandService } from './brand.service';
import { Brand } from '../models/brand.model';
import { environment } from '../../environments/environment';

describe('BrandService', () => {
    let service: BrandService;
    let httpMock: HttpTestingController;
    const apiUrl = `${environment.apiUrl}/brands`;

    const mockBrand: Brand = {
        id: '1',
        nome: 'Toyota',
        pais: 'Japão',
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z'
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [BrandService]
        });
        service = TestBed.inject(BrandService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('getAll', () => {
        it('should return an array of brands', () => {
            const mockBrands: Brand[] = [mockBrand];

            service.getAll().subscribe(brands => {
                expect(brands).toEqual(mockBrands);
                expect(brands.length).toBe(1);
            });

            const req = httpMock.expectOne(apiUrl);
            expect(req.request.method).toBe('GET');
            req.flush(mockBrands);
        });

        it('should return an empty array when no brands exist', () => {
            service.getAll().subscribe(brands => {
                expect(brands).toEqual([]);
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
        it('should return a single brand', () => {
            service.getById('1').subscribe(brand => {
                expect(brand).toEqual(mockBrand);
            });

            const req = httpMock.expectOne(`${apiUrl}/1`);
            expect(req.request.method).toBe('GET');
            req.flush(mockBrand);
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
        it('should create a new brand', () => {
            const newBrand = { nome: 'Honda', pais: 'Japão' };

            service.create(newBrand).subscribe(brand => {
                expect(brand.nome).toBe(newBrand.nome);
                expect(brand.pais).toBe(newBrand.pais);
            });

            const req = httpMock.expectOne(apiUrl);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(newBrand);
            req.flush({ ...mockBrand, ...newBrand });
        });

        it('should handle validation error', () => {
            const invalidBrand = { nome: '', pais: '' };

            service.create(invalidBrand).subscribe({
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
        it('should update a brand', () => {
            const updateData = { nome: 'Toyota Updated' };
            const updatedBrand = { ...mockBrand, ...updateData };

            service.update('1', updateData).subscribe(brand => {
                expect(brand.nome).toBe('Toyota Updated');
            });

            const req = httpMock.expectOne(`${apiUrl}/1`);
            expect(req.request.method).toBe('PATCH');
            expect(req.request.body).toEqual(updateData);
            req.flush(updatedBrand);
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
        it('should delete a brand', () => {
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
