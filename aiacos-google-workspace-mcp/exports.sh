# Signs the MCP tokens this server issues, and encrypts the token store on disk.
# It must stay the same across restarts and updates, or every client has to sign
# in again: derive_entropy gives the same value for the life of the install.
export APP_AIACOS_GOOGLE_WORKSPACE_MCP_JWT_SIGNING_KEY="$(derive_entropy "${app_entropy_identifier}-jwt-signing-key")"
