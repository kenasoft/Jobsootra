"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CareerAdvisorsModule = void 0;
const common_1 = require("@nestjs/common");
const career_advisors_service_1 = require("./career-advisors.service");
const career_advisors_controller_1 = require("./career-advisors.controller");
let CareerAdvisorsModule = class CareerAdvisorsModule {
};
exports.CareerAdvisorsModule = CareerAdvisorsModule;
exports.CareerAdvisorsModule = CareerAdvisorsModule = __decorate([
    (0, common_1.Module)({
        controllers: [career_advisors_controller_1.CareerAdvisorsController],
        providers: [career_advisors_service_1.CareerAdvisorsService],
    })
], CareerAdvisorsModule);
//# sourceMappingURL=career-advisors.module.js.map