import {
	registerDecorator,
	ValidationOptions,
	ValidatorConstraint,
	ValidatorConstraintInterface,
	type ValidationArguments
} from 'class-validator';
import { getValidPersonLinkedinUrl } from 'src/helpers/common.helper';

@ValidatorConstraint({ async: true })
export class IsValidLinkedinUrlConstraint implements ValidatorConstraintInterface {
	validate(value: string, args: ValidationArguments) {
		const result = getValidPersonLinkedinUrl(value);
		return result.isValid;
	}

	defaultMessage(args: ValidationArguments) {
		return `${args.property} is not a valid LinkedIn URL`;
	}
}

export function IsValidLinkedinUrl(validationOptions?: ValidationOptions) {
	return function (object: object, propertyName: string) {
		registerDecorator({
			name: 'isValidLinkedinUrl',
			target: object.constructor,
			propertyName: propertyName,
			constraints: [],
			options: validationOptions,
			validator: IsValidLinkedinUrlConstraint
		});
	};
}
