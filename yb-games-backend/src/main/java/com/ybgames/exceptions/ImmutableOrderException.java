package com.ybgames.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.FORBIDDEN)
public class ImmutableOrderException extends RuntimeException {
    public ImmutableOrderException(String message) {
        super(message);
    }
}
