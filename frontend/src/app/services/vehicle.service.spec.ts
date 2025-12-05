import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { VehicleService } from './vehicle.service';
import { Vehicle, CreateVehicleDto, UpdateVehicleDto } from '../models/vehicle.model';
import { environment } from '../../environments/environment';

describe('VehicleService', () => {
    let service: VehicleService;
    let httpMock: HttpTestingController;
    const apiUrl = `${environment.apiUrl}/vehicles`;

    const mockVehicle: Vehicle = {
        id: '1',
        placa: 'ABC1234',
        chassi: '9BWZZZ377VT004251',
        renavam: '12345678901',
        modelId: 'model-1',
        ano: 2023,
        model: {
            id: 'model-1',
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
        },
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z'
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [VehicleService]
        });
        service = TestBed.inject(VehicleService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('getAll', () => {
        it('should return an array of vehicles', () => {
            const mockVehicles: Vehicle[] = [mockVehicle];

            service.getAll().subscribe(vehicles => {
                expect(vehicles).toEqual(mockVehicles);
                expect(vehicles.length).toBe(1);
            });

            const req = httpMock.expectOne(apiUrl);
            expect(req.request.method).toBe('GET');
            req.flush(mockVehicles);
        });

        it('should return an empty array when no vehicles exist', () => {
            service.getAll().subscribe(vehicles => {
                expect(vehicles).toEqual([]);
                expect(vehicles.length).toBe(0);
            });

            const req = httpMock.expectOne(apiUrl);
            req.flush([]);
        });

        it('should handle HTTP error', () => {
            const errorMessage = 'Server error';

            service.getAll().subscribe({
                next: () => fail('should have failed with 500 error'),
                error: (error) => {
                    expect(error.status).toBe(500);
                }
            });

            const req = httpMock.expectOne(apiUrl);
            req.flush(errorMessage, { status: 500, statusText: 'Server Error' });
        });
    });

    describe('getOne', () => {
        it('should return a single vehicle', () => {
            service.getOne('1').subscribe(vehicle => {
                expect(vehicle).toEqual(mockVehicle);
                expect(vehicle.id).toBe('1');
            });

            const req = httpMock.expectOne(`${apiUrl}/1`);
            expect(req.request.method).toBe('GET');
            req.flush(mockVehicle);
        });

        it('should handle 404 error when vehicle not found', () => {
            service.getOne('999').subscribe({
                next: () => fail('should have failed with 404 error'),
                error: (error) => {
                    expect(error.status).toBe(404);
                }
            });

            const req = httpMock.expectOne(`${apiUrl}/999`);
            req.flush('Not found', { status: 404, statusText: 'Not Found' });
        });
    });

    describe('create', () => {
        it('should create a new vehicle', () => {
            const createDto: CreateVehicleDto = {
                placa: 'ABC1234',
                chassi: '9BWZZZ377VT004251',
                renavam: '12345678901',
                modelId: 'model-1',
                ano: 2023
            };

            service.create(createDto).subscribe(vehicle => {
                expect(vehicle).toEqual(mockVehicle);
                expect(vehicle.placa).toBe(createDto.placa);
            });

            const req = httpMock.expectOne(apiUrl);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(createDto);
            req.flush(mockVehicle);
        });

        it('should handle validation error', () => {
            const createDto: CreateVehicleDto = {
                placa: '',
                chassi: '',
                renavam: '',
                modelId: '',
                ano: 2023
            };

            service.create(createDto).subscribe({
                next: () => fail('should have failed with 400 error'),
                error: (error) => {
                    expect(error.status).toBe(400);
                }
            });

            const req = httpMock.expectOne(apiUrl);
            req.flush('Validation error', { status: 400, statusText: 'Bad Request' });
        });
    });

    describe('update', () => {
        it('should update a vehicle', () => {
            const updateDto: UpdateVehicleDto = {
                ano: 2024
            };

            const updatedVehicle = { ...mockVehicle, ano: 2024 };

            service.update('1', updateDto).subscribe(vehicle => {
                expect(vehicle).toEqual(updatedVehicle);
                expect(vehicle.ano).toBe(2024);
            });

            const req = httpMock.expectOne(`${apiUrl}/1`);
            expect(req.request.method).toBe('PATCH');
            expect(req.request.body).toEqual(updateDto);
            req.flush(updatedVehicle);
        });

        it('should handle 404 error when updating non-existent vehicle', () => {
            const updateDto: UpdateVehicleDto = { ano: 2024 };

            service.update('999', updateDto).subscribe({
                next: () => fail('should have failed with 404 error'),
                error: (error) => {
                    expect(error.status).toBe(404);
                }
            });

            const req = httpMock.expectOne(`${apiUrl}/999`);
            req.flush('Not found', { status: 404, statusText: 'Not Found' });
        });
    });

    describe('delete', () => {
        it('should delete a vehicle', () => {
            service.delete('1').subscribe(response => {
                expect(response).toBeNull();
            });

            const req = httpMock.expectOne(`${apiUrl}/1`);
            expect(req.request.method).toBe('DELETE');
            req.flush(null);
        });

        it('should handle 404 error when deleting non-existent vehicle', () => {
            service.delete('999').subscribe({
                next: () => fail('should have failed with 404 error'),
                error: (error) => {
                    expect(error.status).toBe(404);
                }
            });

            const req = httpMock.expectOne(`${apiUrl}/999`);
            req.flush('Not found', { status: 404, statusText: 'Not Found' });
        });
    });
});
