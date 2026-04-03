import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StorageService } from './core/services/storage.service';
import { DeviceType } from './core/models/auth/enum';
import { isPlatformBrowser } from '@angular/common';
import { Chart } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected title = 'build-lah-tenant-portal';

  deviceType = DeviceType.Web;
  DeviceType: typeof DeviceType = DeviceType;

  constructor(
    private storageService: StorageService,
    @Inject(PLATFORM_ID) private platform: Object
  ) {}

  ngOnInit() {
    Chart.register(ChartDataLabels);

    if (isPlatformBrowser(this.platform)) this.initDevice();
  }

  private initDevice() {
    if (!this.storageService.deviceId) {
      this.storageService.deviceId = Math.random().toString(36).substr(2);
    }

    if (/iPhone|iPad|iPod/i.test(navigator.userAgent))
      this.deviceType = DeviceType.IOS;
    else if (
      /Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    )
      this.deviceType = DeviceType.Android;
  }
}
