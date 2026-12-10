import { BadGatewayException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface MockPayResponse {
  id_transaccion: string;
  checkout_url: string;
}

@Injectable()
export class MockPayService {
  constructor(private readonly configService: ConfigService) {}

  async createPaymentIntention(amount: number, paymentId: number) {
    const apiUrl = this.configService.getOrThrow<string>('MOCKPAY_API_URL');

    const secretKey =
      this.configService.getOrThrow<string>('MOCKPAY_SECRET_KEY');

    console.log('MockPay API URL:', apiUrl);
    console.log('MockPay Secret Key cargada:', Boolean(secretKey));
    console.log('Longitud de Secret Key:', secretKey.length);
    
    const currency = this.configService.getOrThrow<string>('CURRENCY');

    let response: Response;

    try {
      response = await fetch(`${apiUrl}/api/v1/payments`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          currency,
          metadata: {
            order_id: String(paymentId),
          },
        }),
      });
    } catch {
      throw new BadGatewayException('No fue posible conectar con MockPay');
    }

    if (!response.ok) {
      const errorBody = await response.text();

      console.error('Error de MockPay:', {
        status: response.status,
        statusText: response.statusText,
        response: errorBody,
      });

      throw new BadGatewayException(
        'MockPay no pudo crear la intención de pago',
      );
    }

    let data: MockPayResponse;

    try {
      data = (await response.json()) as MockPayResponse;
    } catch {
      throw new BadGatewayException('MockPay devolvió una respuesta inválida');
    }

    if (!data.id_transaccion || !data.checkout_url) {
      throw new BadGatewayException('La respuesta de MockPay está incompleta');
    }

    try {
      new URL(data.checkout_url);
    } catch {
      throw new BadGatewayException(
        'MockPay devolvió una URL de pago inválida',
      );
    }

    return {
      transactionId: data.id_transaccion,
      checkoutUrl: data.checkout_url,
    };
  }
}
