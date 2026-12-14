package com.safeher.api.mail;

public record MailAttachment(String filename, String contentType, byte[] content) {}
