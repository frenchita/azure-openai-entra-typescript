# Azure OpenAI con TypeScript y Entra ID

Este proyecto hace una llamada de chat a un despliegue de Azure OpenAI con el SDK de OpenAI. No necesita una clave del recurso: usa la identidad de tu sesión local de Azure CLI.

## Requisitos

- Git, Azure CLI y una versión LTS de Node.js que siga soportada, con Node.js 22 como mínimo y npm disponible.
- Bash en Linux, macOS o WSL. En WSL, instalá Azure CLI y Node.js dentro de WSL.
- Una suscripción en la nube pública de Azure, acceso de red al recurso y permiso para crearlo y desplegar un modelo, o un despliegue existente que puedas usar.
- Una identidad de Microsoft Entra ID con el rol **Cognitive Services OpenAI User** sobre el recurso. Si no podés asignar roles, pedile a un administrador que te asigne ese rol.

## Instalación

1. Cloná el repositorio y entrá a su carpeta:

   ```bash
   git clone https://github.com/frenchita/azure-openai-entra-typescript.git
   cd azure-openai-entra-typescript
   ```

2. En el portal de Azure, creá un recurso de **Azure OpenAI** o elegí uno existente. Para una prueba aislada, usá un grupo de recursos dedicado. Desde el recurso, abrí Microsoft Foundry y desplegá un modelo compatible con Chat Completions en ese mismo recurso. Podés elegir `gpt-4.1-mini` si está disponible y tenés cuota. Anotá el nombre del despliegue, por ejemplo `chat-demo`.

3. En **Access control (IAM)** del recurso de Azure OpenAI, asigná **Cognitive Services OpenAI User** al usuario que vas a usar en Azure CLI. Iniciá sesión y verificá la cuenta. Reemplazá los dos marcadores por el ID del directorio de la suscripción y el ID de la suscripción, que podés consultar en el portal de Azure:

   ```bash
   az login --tenant TU_TENANT_ID
   az account set --subscription TU_SUSCRIPCION_ID
   az account show --query '{tenant:tenantId,subscription:id,user:user.name}' --output table
   ```

4. Instalá las dependencias:

   ```bash
   npm install
   ```

## Configuración

Copiá el archivo de ejemplo:

```bash
cp .env.example .env
```

Editá `.env` con estos valores:

| Variable | De dónde sale |
| --- | --- |
| `AZURE_OPENAI_ENDPOINT` | El **Endpoint** en **Keys and Endpoint** del recurso. Usá la URL base HTTPS con dominio `openai.azure.com`. No copies ninguna clave. |
| `AZURE_OPENAI_DEPLOYMENT` | El nombre que le diste al despliegue en Foundry. No es el nombre del modelo del catálogo, salvo que hayas elegido el mismo nombre. |

## Ejecución y verificación

```bash
npm run build
npm start
```

Salida esperada de ejemplo. La segunda línea puede variar:

```text
Azure OpenAI OK
DNS translates domain names into IP addresses.
```

La primera línea solo se imprime si el despliegue devuelve texto. El programa usa la API v1 y termina después de una llamada, sin reintentos automáticos.

## Estructura

```text
.
├── .env.example     Variables de configuración sin credenciales.
├── .gitignore       Excluye la configuración local y los archivos generados.
├── package.json     Dependencias y scripts de compilación y ejecución.
├── tsconfig.json    Configuración del compilador TypeScript.
└── src/
    └── index.ts     Obtiene un token y llama al despliegue de chat.
```

## Limpieza

El programa no aprovisiona infraestructura, pero la inferencia en Azure puede generar cargos. Si creaste un grupo dedicado y solo contiene los recursos de esta prueba, comprobá que la suscripción activa sea la correcta, reemplazá el nombre de ejemplo y confirmá el borrado cuando Azure CLI lo pida:

```bash
az group delete --name TU_GRUPO_DE_PRUEBA
```

Si el grupo es compartido, no lo borres: eliminá desde el portal solo los recursos o despliegues que hayas creado para la prueba.

## Solución de problemas

- `Please run 'az login' to setup account.`: iniciá sesión con Azure CLI en el mismo entorno donde ejecutás Node.js. Verificá el usuario y el tenant.
- `Missing environment variable: AZURE_OPENAI_ENDPOINT`: revisá que `.env` exista en la raíz y que el valor no esté vacío. Hacé lo mismo con `AZURE_OPENAI_DEPLOYMENT` si falta esa variable.
- `403`: verificá que el usuario tenga **Cognitive Services OpenAI User** en el recurso correcto. Si la asignación es reciente, esperá a que se propague. Si el error menciona firewall o reglas de red, revisá la conectividad.
- `DeploymentNotFound`: comprobá que el nombre del despliegue coincida con el configurado en `.env`, que pertenezca al recurso del endpoint y que haya terminado de aprovisionarse.
- `429`: revisá el detalle del error y la cuota del despliegue. Si el límite es transitorio y el servicio indica cuánto esperar, respetá esa espera antes de volver a ejecutar.

## Licencia

Dominio público ([The Unlicense](https://unlicense.org)). Podés usar, copiar, modificar, distribuir y vender este código, para lo que quieras, sin pedir permiso y sin nombrar al autor. Ver [LICENSE](LICENSE).

---

📖 Tutorial completo: https://danielsegovia.com/tutoriales/azure-openai-typescript-entra-id/
