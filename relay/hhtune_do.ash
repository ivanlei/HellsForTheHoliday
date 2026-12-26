// Writes back one of the two settings; see hhSet in holiday.ash, which is where
// the names and the words it accepts are listed.

import "relay/holiday.ash";

void main() {
	if (form_field("pwd") != my_hash()) {
		write("no");
		return;
	}
	write(hhSet(form_field("what"), form_field("value")) ? "ok" : "no");
}
