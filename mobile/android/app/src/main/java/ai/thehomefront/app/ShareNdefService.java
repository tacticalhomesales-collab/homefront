package ai.thehomefront.app;

import android.nfc.cardemulation.HostApduService;
import android.os.Bundle;
import java.util.Arrays;

/** Emulates an NFC Forum Type 4 tag whose NDEF record is the current share URL. */
public class ShareNdefService extends HostApduService {
    private static final byte[] AID = hex("D2760000850101");
    private static final byte[] FILE_CC = new byte[] {(byte) 0xE1, 0x03};
    private static final byte[] FILE_NDEF = new byte[] {(byte) 0xE1, 0x04};
    private static final byte[] OK = hex("9000");
    private static final byte[] NOT_FOUND = hex("6A82");
    private static final byte[] BAD_OFFSET = hex("6B00");
    private static final byte[] UNSUPPORTED = hex("6D00");

    private byte[] selected = null;

    @Override
    public byte[] processCommandApdu(byte[] command, Bundle extras) {
        if (command == null || command.length < 4 || (command[0] & 0xFF) != 0x00) return UNSUPPORTED;
        int ins = command[1] & 0xFF;
        int p1 = command[2] & 0xFF;
        int p2 = command[3] & 0xFF;
        if (ins == 0xA4) return select(command, p1);
        if (ins == 0xB0) return read(command, p1, p2);
        return UNSUPPORTED;
    }

    @Override
    public void onDeactivated(int reason) {
        selected = null;
    }

    private byte[] select(byte[] command, int p1) {
        byte[] data = data(command);
        if (p1 == 0x04) {
            selected = null;
            return Arrays.equals(data, AID) ? OK : NOT_FOUND;
        }
        if (data.length == 2 && (Arrays.equals(data, FILE_CC) || Arrays.equals(data, FILE_NDEF))) {
            selected = Arrays.copyOf(data, data.length);
            return OK;
        }
        return NOT_FOUND;
    }

    private byte[] read(byte[] command, int offsetHi, int offsetLo) {
        if (selected == null) return NOT_FOUND;
        byte[] file = Arrays.equals(selected, FILE_CC) ? ShareNdefPayload.capabilityContainer() : ShareNdefPayload.ndefFile();
        int offset = (offsetHi << 8) | offsetLo;
        if (offset > file.length) return BAD_OFFSET;
        int le = le(command);
        int remaining = file.length - offset;
        int count = le == 0 ? remaining : Math.min(le, remaining);
        byte[] slice = Arrays.copyOfRange(file, offset, offset + count);
        byte[] response = Arrays.copyOf(slice, slice.length + 2);
        response[response.length - 2] = (byte) 0x90;
        response[response.length - 1] = 0x00;
        return response;
    }

    private static byte[] data(byte[] command) {
        if (command.length < 5) return new byte[0];
        int lc = command[4] & 0xFF;
        int end = Math.min(command.length, 5 + lc);
        return Arrays.copyOfRange(command, 5, end);
    }

    private static int le(byte[] command) {
        if (command.length < 5) return 0;
        int lc = command[4] & 0xFF;
        int index = 5 + lc;
        if (index < command.length) return command[index] & 0xFF;
        return 0;
    }

    private static byte[] hex(String value) {
        byte[] out = new byte[value.length() / 2];
        for (int i = 0; i < out.length; i++) {
            out[i] = (byte) Integer.parseInt(value.substring(i * 2, i * 2 + 2), 16);
        }
        return out;
    }
}
