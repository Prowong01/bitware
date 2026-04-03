import { Injectable } from '@angular/core';
import * as forge from 'node-forge';
import { environment } from '../../../environments/environment';

@Injectable({
	providedIn: 'root',
})
export class EncryptService {
	encryptData(data: any) {
		var publicKey = forge.pki.publicKeyFromPem(environment.cryptoPubKey);
		var test = publicKey.encrypt(forge.util.encodeUtf8(data), 'RSA-OAEP', {
			md: forge.md.sha1.create(),
		});

		return forge.util.encode64(test);
	}
}
