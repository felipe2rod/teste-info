import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehicleService } from './services/vehicle.service';
import { Vehicle, CreateVehicleDto } from './models/vehicle.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  vehicles: Vehicle[] = [];
  loading = false;
  error: string | null = null;
  showModal = false;
  editingVehicle: Vehicle | null = null;

  formData: CreateVehicleDto = {
    placa: '',
    chassi: '',
    renavam: '',
    modelo: '',
    marca: '',
    ano: new Date().getFullYear()
  };

  constructor(private vehicleService: VehicleService) { }

  ngOnInit() {
    this.loadVehicles();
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
      this.formData = {
        placa: vehicle.placa,
        chassi: vehicle.chassi,
        renavam: vehicle.renavam,
        modelo: vehicle.modelo,
        marca: vehicle.marca,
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
    this.formData = {
      placa: '',
      chassi: '',
      renavam: '',
      modelo: '',
      marca: '',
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

  deleteVehicle(id: string) {
    if (confirm('Tem certeza que deseja excluir este veículo?')) {
      this.vehicleService.delete(id).subscribe({
        next: () => {
          this.loadVehicles();
        },
        error: (err) => {
          this.error = 'Erro ao excluir veículo';
          console.error(err);
        }
      });
    }
  }
}
