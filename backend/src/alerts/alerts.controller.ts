import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { AuthGuard, Roles } from '../auth/auth.guard';

@Controller('alerts')
@UseGuards(AuthGuard)
export class AlertsController {
  constructor(private alerts: AlertsService) {}

  @Get()
  findAll() {
    return this.alerts.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.alerts.findOne(id);
  }

  @Post()
  @Roles('ADMIN', 'ANALYST')
  create(@Body() body: any) {
    return this.alerts.create(body);
  }
}