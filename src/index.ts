import { AzureCliCredential, getBearerTokenProvider } from '@azure/identity';
import OpenAI from 'openai';

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

async function main(): Promise<void> {
  const baseURL = new URL('/openai/v1/', required('AZURE_OPENAI_ENDPOINT'));
  if (baseURL.protocol !== 'https:' || !baseURL.hostname.endsWith('.openai.azure.com')) {
    throw new Error('Expected an HTTPS endpoint on openai.azure.com');
  }
  const deployment = required('AZURE_OPENAI_DEPLOYMENT');
  const getToken = getBearerTokenProvider(
    new AzureCliCredential(),
    'https://cognitiveservices.azure.com/.default',
  );
  const client = new OpenAI({
    baseURL: baseURL.href,
    apiKey: await getToken(),
    maxRetries: 0,
  });
  const response = await client.chat.completions.create({
    model: deployment,
    messages: [{ role: 'user', content: 'Explain DNS in one short sentence.' }],
  });
  const text = response.choices[0]?.message.content?.trim();
  if (!text) throw new Error('The deployment returned no text');
  console.log('Azure OpenAI OK');
  console.log(text);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
