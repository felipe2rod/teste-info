import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehicleService } from './services/vehicle.service';
import { BrandService } from './services/brand.service';
import { ModelService } from './services/model.service';
import { Vehicle, CreateVehicleDto } from './models/vehicle.model';
import { Brand } from './models/brand.model';
import { Model } from './models/model.model';
import { LucideAngularModule, Car, Plus, Edit, Trash2, X, AlertCircle, Search } from 'lucide-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  // Lucide icons
  readonly CarIcon = Car;
  readonly PlusIcon = Plus;
  readonly EditIcon = Edit;
  readonly Trash2Icon = Trash2;
  readonly XIcon = X;
  readonly AlertCircleIcon = AlertCircle;
  readonly SearchIcon = Search;


  vehicles: Vehicle[] = [];
  brands: Brand[] = [];
  models: Model[] = [];
  filteredModels: Model[] = [];
  loading = false;
  error: string | null = null;
  showModal = false;
  editingVehicle: Vehicle | null = null;
  maxYear = new Date().getFullYear() + 1;
  selectedBrandId: string = '';

  // Delete Modal State
  showDeleteModal = false;
  vehicleToDeleteId: string | null = null;
  searchTerm: string = '';

  formData: CreateVehicleDto = {
    placa: '',
    chassi: '',
    renavam: '',
    modelId: '',
    ano: new Date().getFullYear()
  };

  constructor(
    private vehicleService: VehicleService,
    private brandService: BrandService,
    private modelService: ModelService
  ) { }

  ngOnInit() {
    this.loadVehicles();
    this.loadBrands();
    this.loadModels();
  }

  loadBrands() {
    this.brandService.getAll().subscribe({
      next: (data) => {
        this.brands = data;
      },
      error: (err) => {
        console.error('Erro ao carregar marcas:', err);
      }
    });
  }

  loadModels() {
    this.modelService.getAll().subscribe({
      next: (data) => {
        this.models = data;
        this.filteredModels = data;
      },
      error: (err) => {
        console.error('Erro ao carregar modelos:', err);
      }
    });
  }

  onBrandChange() {
    if (this.selectedBrandId) {
      this.filteredModels = this.models.filter(m => m.brandId === this.selectedBrandId);
    } else {
      this.filteredModels = this.models;
    }
    this.formData.modelId = '';
  }

  loadVehicles() {
    this.loading = true;
    this.error = null;
    this.vehicleService.getAll().subscribe({
      next: (data) => {
        this.vehicles = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erro ao carregar veículos';
        this.loading = false;
        console.error(err);
      }
    });
  }

  openModal(vehicle?: Vehicle) {
    if (vehicle) {
      this.editingVehicle = vehicle;
      this.selectedBrandId = vehicle.model.brandId;
      this.onBrandChange();
      this.formData = {
        placa: vehicle.placa,
        chassi: vehicle.chassi,
        renavam: vehicle.renavam,
        modelId: vehicle.modelId,
        ano: vehicle.ano
      };
    } else {
      this.editingVehicle = null;
      this.resetForm();
    }
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingVehicle = null;
    this.resetForm();
  }

  resetForm() {
    this.selectedBrandId = '';
    this.filteredModels = this.models;
    this.formData = {
      placa: '',
      chassi: '',
      renavam: '',
      modelId: '',
      ano: new Date().getFullYear()
    };
  }

  onSubmit() {
    if (this.editingVehicle) {
      this.vehicleService.update(this.editingVehicle.id, this.formData).subscribe({
        next: () => {
          this.loadVehicles();
          this.closeModal();
        },
        error: (err) => {
          this.error = err.error?.message || 'Erro ao atualizar veículo';
          console.error(err);
        }
      });
    } else {
      this.vehicleService.create(this.formData).subscribe({
        next: () => {
          this.loadVehicles();
          this.closeModal();
        },
        error: (err) => {
          this.error = err.error?.message || 'Erro ao criar veículo';
          console.error(err);
        }
      });
    }
  }

  confirmDelete(id: string) {
    this.vehicleToDeleteId = id;
    this.showDeleteModal = true;
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.vehicleToDeleteId = null;
  }

  deleteVehicle() {
    if (this.vehicleToDeleteId) {
      this.vehicleService.delete(this.vehicleToDeleteId).subscribe({
        next: () => {
          this.loadVehicles();
          this.cancelDelete();
        },
        error: (err) => {
          this.error = 'Erro ao excluir veículo';
          console.error(err);
          this.cancelDelete();
        }
      });
    }
  }

  get filteredVehicles(): Vehicle[] {
    if (!this.searchTerm.trim()) {
      return this.vehicles;
    }

    const term = this.searchTerm.toLowerCase().trim();
    return this.vehicles.filter(vehicle => {
      const placa = vehicle.placa?.toLowerCase() || '';
      const marca = vehicle.model?.brand?.nome?.toLowerCase() || '';
      const modelo = vehicle.model?.nome?.toLowerCase() || '';
      const chassi = vehicle.chassi?.toLowerCase() || '';
      const renavam = vehicle.renavam?.toLowerCase() || '';
      const ano = vehicle.ano?.toString() || '';

      return placa.includes(term) ||
        marca.includes(term) ||
        modelo.includes(term) ||
        chassi.includes(term) ||
        renavam.includes(term) ||
        ano.includes(term);
    });
  }
}
