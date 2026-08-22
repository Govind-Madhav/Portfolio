output "resource_group_name" {
  description = "The name of the Azure Resource Group."
  value       = azurerm_resource_group.rg.name
}

output "acr_name" {
  description = "The name of the Azure Container Registry."
  value       = azurerm_container_registry.acr.name
}

output "acr_login_server" {
  description = "The login server for the Azure Container Registry."
  value       = azurerm_container_registry.acr.login_server
}

output "acr_admin_username" {
  description = "Admin username for ACR."
  value       = azurerm_container_registry.acr.admin_username
}

output "acr_admin_password" {
  description = "Admin password for ACR."
  value       = azurerm_container_registry.acr.admin_password
  sensitive   = true
}

output "container_app_name" {
  description = "Name of the deployed Container App."
  value       = azurerm_container_app.app.name
}

output "container_app_fqdn" {
  description = "The fully qualified domain name (FQDN) of the application."
  value       = azurerm_container_app.app.ingress[0].fqdn
}

output "container_app_url" {
  description = "The HTTPs URL to access the deployed Next.js portfolio."
  value       = "https://${azurerm_container_app.app.ingress[0].fqdn}"
}

output "deployment_instructions" {
  description = "Commands to build and push your container image to ACR."
  value       = <<EOT
===================================================================
Deployment Quickstart Steps:
===================================================================
1. Login to Azure Container Registry:
   az acr login --name ${azurerm_container_registry.acr.name}

2. Build your container image locally:
   docker build -t ${azurerm_container_registry.acr.login_server}/portfolio:latest .

3. Push container image to ACR:
   docker push ${azurerm_container_registry.acr.login_server}/portfolio:latest

4. Restart your Azure Container App to load the updated image:
   az containerapp revision restart --name ${azurerm_container_app.app.name} --resource-group ${azurerm_resource_group.rg.name}
===================================================================
EOT
}
