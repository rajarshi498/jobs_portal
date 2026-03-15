// Import with `import * as Sentry from "@sentry/node"` if you are using ESM
// import * as Sentry from "@sentry/node"
// import {nodeProfilingIntegration} from "@sentry/profiling-node"

// Sentry.init({
//   dsn: "https://9a549ece1f9d16ee3bee9ccd2cb7809b@o4510108615311360.ingest.us.sentry.io/4510108621996032",
//   // Setting this option to true will send default PII data to Sentry.
//   // For example, automatic IP address collection on events
//   sendDefaultPii: true,
//   integrations:[
//     nodeProfilingIntegration(),
//     Sentry.mongooseIntegration(),
//   ]
// });