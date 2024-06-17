import { BadRequestException, FileTypeValidator, HttpException, HttpStatus, ParseFilePipe } from '@nestjs/common';
import { isMobilePhone } from 'class-validator';
import { COUNTRIES } from '../constants/countries';
import { MobileDTO } from '../dto/mobile.dto';

export interface IsMobileValidOptions {
	throw_error?: boolean;
}

export function isMobileValid(mobile: MobileDTO, options?: IsMobileValidOptions): boolean {
	if (!mobile || !mobile.countryCode || !mobile.number) {
		return true;
	}

	const country = COUNTRIES.find((c) => c.id === mobile.countryCode);

	if (!country) {
		if (options?.throw_error === false) {
			return false;
		}

		throw new BadRequestException(`Country with '${mobile.countryCode}' code doesn't exist!`);
	}

	mobile.fullNumber = `${country.code.mobile}${mobile.number}`;

	return isMobilePhone(`+${mobile.fullNumber}`, undefined, { strictMode: true });
}

const ERROR_MAPPING = {
	'File is required': 'File is required',
	'Validation failed (expected type is /.(jpg|jpeg|png)/)': 'File has to be .jpg/.jpeg or png extension'
};
export const fileValidation = (regex = /.(jpg|jpeg|png)/, errorMapper: Record<string, string> = ERROR_MAPPING) =>
	new ParseFilePipe({
		validators: [new FileTypeValidator({ fileType: new RegExp(regex) })],
		fileIsRequired: true,
		exceptionFactory: (error) => {
			throw new HttpException({ error: errorMapper[error] }, HttpStatus.UNPROCESSABLE_ENTITY);
		}
	});
