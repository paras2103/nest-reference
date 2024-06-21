import {
	ValidationArguments,
	ValidationOptions,
	ValidatorConstraint,
	ValidatorConstraintInterface,
	buildMessage,
	registerDecorator
} from 'class-validator';
import type { MobileDTO } from '../dto/mobile.dto';
import { isMobileValid } from '../utils';

interface IsMobileOptions {
	throw_error?: boolean;
}
export function IsMobile(options?: IsMobileOptions, validationOptions?: ValidationOptions) {
	const defaultOptions: IsMobileOptions = {};

	return function (object: object, propertyName: string) {
		registerDecorator({
			name: 'isMobile',
			target: object.constructor,
			propertyName: propertyName,
			constraints: [],
			options: validationOptions,
			validator: new IsMobileValidatorConstraint(options ?? defaultOptions)
		});
	};
}

@ValidatorConstraint({ async: false })
class IsMobileValidatorConstraint implements ValidatorConstraintInterface {
	constructor(private readonly options: IsMobileOptions) {}

	validate(value: MobileDTO, args: ValidationArguments) {
		return isMobileValid(value, { throw_error: true });
	}

	defaultMessage(args?: ValidationArguments): string {
		return buildMessage((eachPrefix) => {
			let message = `$property is not valid, please try again`;

			if (eachPrefix) {
				message = `$eachPrefix ${message}`;
			}

			return message;
		})();
	}
}
